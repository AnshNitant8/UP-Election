import pandas as pd,geopandas as gpd,shapely,json
R='/root/rep/data/'
w=pd.read_pickle(R+'wide.pkl'); ae=pd.read_csv(R+'ae_candidates.csv'); ga=pd.read_csv(R+'ga_candidates.csv'); ge=pd.read_csv(R+'ge_candidates.csv')
for d in(ae,ga,ge): d['party']=d.party.replace({'AD':'AD(S)'})
ES=['AE2012','LS2014','AE2017','LS2019','AE2022','LS2024']
g=gpd.read_file('/home/user/datameet/maps/assembly-constituencies/India_AC.shp'); g=g[g.ST_NAME.str.upper().str.contains('UTTAR PR')&(g.AC_NO>0)].to_crs(32644).dissolve('AC_NO')
print(len(g),set(w.index)-set(g.index))
g['geometry']=g.buffer(0); g=g.loc[w.index]
try: geo=shapely.coverage_simplify(g.geometry.values,1100)
except Exception as e: print('cov fail',e); geo=g.simplify(700).values
x0,y0,x1,y1=shapely.total_bounds(geo); K=1000/(x1-x0); H=round((y1-y0)*K)
def path(s):
    s=[s] if s.geom_type=='Polygon' else [p for p in getattr(s,'geoms',[]) if p.geom_type=='Polygon']
    mx=max(p.area for p in s); o=''
    for p in s:
        if p.area<mx*.01: continue
        for r in [p.exterior,*[i for i in p.interiors if shapely.Polygon(i).area*K*K>30]]:
            q=[(round((x-x0)*K),round((y1-y)*K)) for x,y in r.coords]; o+='M'+'L'.join(f'{a} {b}' for a,b in q[:-1])+'Z'
    return o
gs=gpd.GeoSeries(geo,index=w.index)
MAIN=['BJP','SP','BSP','INC','RLD','AD(S)']
def topv(df,keep=()):
    t=df.groupby('party').votes.sum(); T=t.sum(); t=t.drop('NOTA',errors='ignore').sort_values(ascending=False)/T*100
    return {p:round(float(v),1) for p,v in t.items() if (v>=2 or p in MAIN or p in keep) and p!='IND'}
HI=dict(zip(sorted(w.district.unique()),'आगरा अलीगढ़ अम्बेडकर_नगर अमेठी अमरोहा औरैया अयोध्या आज़मगढ़ बागपत बहराइच बलिया बलरामपुर बांदा बाराबंकी बरेली बस्ती भदोही बिजनौर बदायूं बुलंदशहर चंदौली चित्रकूट देवरिया एटा इटावा फर्रुखाबाद फतेहपुर फिरोजाबाद गौतम_बुद्ध_नगर गाजियाबाद गाजीपुर गोंडा गोरखपुर हमीरपुर हापुड़ हरदोई हाथरस जालौन जौनपुर झांसी कन्नौज कानपुर_देहात कानपुर_नगर कासगंज कौशाम्बी कुशीनगर लखीमपुर_खीरी ललितपुर लखनऊ महाराजगंज महोबा मैनपुरी मथुरा मऊ मेरठ मिर्जापुर मुरादाबाद मुजफ्फरनगर पीलीभीत प्रतापगढ़ प्रयागराज रायबरेली रामपुर सहारनपुर संभल संत_कबीर_नगर शाहजहांपुर शामली श्रावस्ती सिद्धार्थनगर सीतापुर सोनभद्र सुल्तानपुर उन्नाव वाराणसी'.replace('_','\u00a0').split(' ')))
assert len(HI)==75
D=[];S={};REG=[]
def area(z,grow):
    u=shapely.union_all(gs.loc[z.index].values); u=shapely.make_valid(u.buffer(grow).buffer(-grow)); c=shapely.Point(shapely.maximum_inscribed_circle(u,tolerance=500).coords[0])
    d=dict(s=[int(i) for i in z.index],d=path(u),c=[round((c.x-x0)*K),round((y1-c.y)*K)],e={})
    for e in ES:
        src=ae if e[0]=='A' else ga; q=src[(src.year==int(e[2:]))&src.ac_no.isin(z.index)]
        seats=z[e+'_wparty'].replace({'AD':'AD(S)'}).value_counts().to_dict(); v=topv(q,seats)
        lead=sorted(seats,key=lambda p:(-seats[p],-v.get(p,0)))[0]
        m=dict(l=lead,s=seats,v=v)
        if sum(seats[p]==seats[lead] for p in seats)>1: m['x']=1
        if e[0]=='A': m['to']=round(float(z[e+'_valid'].sum()/z[e+'_electors'].sum()*100),1)
        d['e'][e]=m
    return d
for n in ['Western UP','Braj','Rohilkhand','Awadh','Bundelkhand','Purvanchal']: REG.append(dict(n=n,**area(w[w.region==n],150)))
PS={}
for e in ES:
    src=ae if e[0]=='A' else ga; q=src[src.year==int(e[2:])]; tot=q.groupby('ac_no').votes.sum(); g2=q.groupby(['ac_no','party']).votes.sum()
    for k in w.index: PS[e,k]=[round(float(g2[k,p]/tot[k]*100),1) if (k,p) in g2.index else None for p in MAIN]
for n,z in w.groupby('district'):
    d=dict(n=n,h=HI[n],r=z.region.mode()[0],**area(z,60))
    d['mp']=[]
    for pcn in sorted(z.pc_no.unique()):
        a=[int(pcn),str(z[z.pc_no==pcn].pc_name.iloc[0]).title()]
        for y in(2014,2019,2024):
            q=ge[(ge.year==y)&(ge.pc_no==pcn)]; r=q.sort_values('votes').iloc[-1]; a.append([r.candidate if not str(r.candidate).isupper() else r.candidate.title(),r.party,round(float(r.votes/q.votes.sum()*100),1)])
        d['mp'].append(a)
    D.append(d)
for i,r in w.iterrows():
    S[int(i)]=dict(n=r.ac_name,k=r.reserved,pc=r.pc_name.title(),d=path(gs[i]),e={e:[r[e+'_winner'],r[e+'_wparty'].replace('AD(S)','AD').replace('AD','AD(S)') if r[e+'_wparty'] in('AD','AD(S)') else r[e+'_wparty'],round(r[e+'_wshare'],1),r[e+'_runner'],r[e+'_rparty'],round(r[e+'_rshare'],1),int(r[e+'_margin']),PS[e,i]] for e in ES})
T={}
for e in ES:
    src=ae if e[0]=='A' else ga; q=src[src.year==int(e[2:])]; sc=w[e+'_wparty'].replace({'AD':'AD(S)'}).value_counts().to_dict(); T[e]=dict(v=topv(q,sc),s=sc)
    if e[0]=='L':
        T[e]['v']=topv(ge[ge.year==int(e[2:])],sc); T[e]['mp']=ge[ge.year==int(e[2:])].sort_values('votes').groupby('pc_no').party.last().value_counts().to_dict()
    print(e,T[e]); 0 and print('  districts led',pd.Series([d['e'][e]['l'] for d in D]).value_counts().to_dict(),'ties',[d['n'] for d in D if 'x' in d['e'][e]])
# Alliances as they fought each election: [NDA, the SP's side]. NISHAD candidates used the BJP symbol in 2024.
SIDES={'AE2012':[['BJP'],['SP']],'LS2014':[['BJP','AD(S)'],['SP']],'AE2017':[['BJP','AD(S)','SBSP'],['SP','INC']],'LS2019':[['BJP','AD(S)'],['SP','BSP','RLD']],
  'AE2022':[['BJP','AD(S)','NISHAD'],['SP','RLD','SBSP','APNDLK','NCP']],'LS2024':[['BJP','AD(S)','RLD','SBSP'],['SP','INC','AITC']]}
NOW=[['BJP','AD(S)','NISHAD','RLD','SBSP'],['SP','INC']]
def sides(q,S): T=q.votes.sum(); return [round(float(q[q.party.isin(s)].votes.sum()/T*100),1) for s in S]
for e in ES:
    y=int(e[2:]); q=(ae if e[0]=='A' else ga); q=q[q.year==y]
    for d in D+REG: d['e'][e]['a']=sides(q[q.ac_no.isin(d['s'])],SIDES[e])
    for k,z in q.groupby('ac_no'): S[int(k)].setdefault('a',{})[e]=sides(z,SIDES[e])
    T[e]['a']=sides(q if e[0]=='A' else ge[ge.year==y],SIDES[e])
# Exact 2022 winning margin in points, for the battleground lists
for k,z in ae[(ae.year==2022)].groupby('ac_no'): v=z[z.party!='NOTA'].votes.nlargest(2).values; S[int(k)]['m']=round(float((v[0]-v[1])/z.votes.sum()*100),2)
# Turnout: valid votes (with NOTA, without rejected postal votes) as a share of electors
for e in ('AE2012','AE2017','AE2022'):
    T[e]['to']=round(float(w[e+'_valid'].sum()/w[e+'_electors'].sum()*100),1)
    for k,r in w.iterrows(): S[int(k)].setdefault('to',{})[e]=round(float(r[e+'_valid']/r[e+'_electors']*100),1)
T['AE2022']['g']=sides(ae[ae.year==2022],NOW)+[sum(n for p,n in T['AE2022']['s'].items() if p in s) for s in NOW]
for e in ES: print(e,T[e]['a'],[sum(n for p,n in T[e]['s'].items() if p in s) for s in SIDES[e]])
print('grouped as in 2027',T['AE2022']['g'])
def dump(f):
    J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    f.write('{"w":1000,"h":%d,"T":%s,\n"D":[\n'%(H,J(T))+',\n'.join(J(d) for d in D)+'\n],\n"R":[\n'+',\n'.join(J(d) for d in REG)+'\n],\n"S":{\n'+',\n'.join(f'"{k}":{J(v)}' for k,v in S.items())+'\n}}\n')
for p in('final',): dump(open(f'/root/site/{p}/data.json','w'))
