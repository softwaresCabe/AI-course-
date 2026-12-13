"""SkillSprint 24-month financial model (base / conservative / aggressive).

Regenerates company/financial-model.csv. All inputs are planning ASSUMPTIONS documented in
company/unit-economics.md. Policy: $0 paid advertising in every scenario.

Usage:
  python3 company/financial-model.py                 # write CSV + print summary
  python3 company/financial-model.py --sensitivity   # also print the +/-20% lever table
"""
import csv, copy, sys, os

PRICE_M=29.0; PRICE_A=199.0; PRICE_F=149.0; PRICE_T=25.0; FOUNDING_CAP=1000

def step(m, sched):
    for (a,b,v) in sched:
        if a<=m<=b: return v
    return sched[-1][2]

BASE = dict(
  name="base",
  v1=20000, v2=12000, g1=0.11, g2=0.07,
  signup=0.06,
  f2p=[(1,1,0.06),(2,3,0.035),(4,12,0.04),(13,24,0.045)],
  annual_share=[(1,3,0.65),(4,24,0.55)],
  churn_m=0.08, renew_a=0.55, refund=0.04,
  team=[(1,3,0),(4,6,12),(7,9,24),(10,12,36),(13,18,50),(19,24,70)],
  renew_t=0.85,
  msgs=75, cost_msg=0.011, team_msgs=45,
  grading=0.04, hosting=0.20, free_cost=0.05,
  affil_share=0.15, ref_share=0.10, ref_credit=20.0,
  opex=dict(
    launch=[(1,1,5000),(2,24,0)],
    tools=[(1,6,650),(7,12,900),(13,24,1400)],
    agents=[(1,12,800),(13,24,1500)],
    growth=[(1,12,800),(13,24,1500)],
    contractors=[(1,12,1500),(13,24,3000)],
    services=[(1,12,500),(13,24,800)],
    founder=[(1,6,0),(7,12,3000),(13,24,6000)],
    staff=[(1,12,0),(13,24,2500)],
  ))

CONS = copy.deepcopy(BASE); CONS.update(
  name="conservative", v1=10000, v2=6000, g1=0.07, g2=0.05, signup=0.045,
  f2p=[(1,1,0.04),(2,12,0.025),(13,24,0.03)],
  annual_share=[(1,3,0.55),(4,24,0.45)],
  churn_m=0.11, renew_a=0.40, refund=0.06,
  team=[(1,5,0),(6,9,6),(10,12,12),(13,18,25),(19,24,35)], renew_t=0.75,
  msgs=100, cost_msg=0.014, affil_share=0.10, ref_share=0.06)
CONS["opex"]=dict(
    launch=[(1,1,4000),(2,24,0)],
    tools=[(1,12,600),(13,24,900)],
    agents=[(1,12,700),(13,24,1000)],
    growth=[(1,12,500),(13,24,800)],
    contractors=[(1,12,1000),(13,24,1500)],
    services=[(1,12,450),(13,24,600)],
    founder=[(1,12,0),(13,24,2000)],
    staff=[(1,24,0)])

AGGR = copy.deepcopy(BASE); AGGR.update(
  name="aggressive", v1=35000, v2=20000, g1=0.15, g2=0.08, signup=0.075,
  f2p=[(1,1,0.07),(2,12,0.05),(13,24,0.055)],
  annual_share=[(1,3,0.70),(4,24,0.60)],
  churn_m=0.06, renew_a=0.65, refund=0.03,
  team=[(1,2,0),(3,6,25),(7,9,50),(10,12,75),(13,18,110),(19,24,150)], renew_t=0.95,
  msgs=70, cost_msg=0.010, affil_share=0.20, ref_share=0.14)
AGGR["opex"]=dict(
    launch=[(1,1,7000),(2,24,0)],
    tools=[(1,6,800),(7,12,1300),(13,24,2200)],
    agents=[(1,6,1000),(7,12,1800),(13,24,3000)],
    growth=[(1,6,1500),(7,12,3000),(13,24,5000)],
    contractors=[(1,6,2000),(7,12,3500),(13,24,6000)],
    services=[(1,12,700),(13,24,1200)],
    founder=[(1,3,0),(4,12,5000),(13,24,8000)],
    staff=[(1,9,0),(10,12,3000),(13,24,9000)])

def run(p, overrides=None):
    p=copy.deepcopy(p)
    if overrides: 
        for k,v in overrides.items():
            if callable(v): v(p)
            else: p[k]=v
    rows=[]; monthly=0; annual=[]; team=[]; founding_sold=0
    signups_hist=[]; cum_net=0; cash=0; mins=0; be=None
    for m in range(1,25):
        if m==1: vis=p["v1"]
        elif m==2: vis=p["v2"]
        elif m<=12: vis=p["v2"]*(1+p["g1"])**(m-2)
        else: vis=p["v2"]*(1+p["g1"])**10*(1+p["g2"])**(m-12)
        vis=round(vis*p.get("vis_mult",1))
        su=round(vis*p["signup"])
        f2p=step(m,p["f2p"])*p.get("f2p_mult",1)
        ns=round(su*f2p)
        nt=round(step(m,p["team"])*p.get("team_mult",1))
        ref=round(ns*p["refund"])
        net=ns-ref
        ash=min(0.95,step(m,p["annual_share"])*p.get("annual_mult",1))
        na=round(net*ash); nm=net-na
        f=min(na, max(0,FOUNDING_CAP-founding_sold)); founding_sold+=f
        cash_in=0
        # churn monthly
        cm=round(monthly*p["churn_m"])
        monthly=monthly-cm+nm
        cash_in+=monthly*PRICE_M
        # annual renewals
        lost_a=0
        for c in annual:
            age=m-c["start"]
            if age>0 and age%12==0:
                keep=round(c["n"]*p["renew_a"]); lost_a+=c["n"]-keep; c["n"]=keep; c["price"]=PRICE_A
                cash_in+=keep*PRICE_A
        if f: annual.append(dict(start=m,n=f,price=PRICE_F)); cash_in+=f*PRICE_F
        if na-f: annual.append(dict(start=m,n=na-f,price=PRICE_A)); cash_in+=(na-f)*PRICE_A
        lost_t=0
        for c in team:
            age=m-c["start"]
            if age>0 and age%12==0:
                keep=round(c["n"]*p["renew_t"]); lost_t+=c["n"]-keep; c["n"]=keep
                cash_in+=keep*PRICE_T*12
        if nt: team.append(dict(start=m,n=nt)); cash_in+=nt*PRICE_T*12
        churned=ref+cm+lost_a+lost_t
        n_ann=sum(c["n"] for c in annual); n_team=sum(c["n"] for c in team)
        active=monthly+n_ann+n_team
        mrr=monthly*PRICE_M*p.get("price_mult",1)+sum(c["n"]*c["price"]/12 for c in annual)*p.get("price_mult",1)+n_team*PRICE_T
        # COGS
        cmsg=p["cost_msg"]*p.get("cost_mult",1)
        ind=monthly+n_ann
        ai=ind*(p["msgs"]*cmsg+p["grading"])+n_team*(p["team_msgs"]*cmsg+p["grading"]*0.6)
        host=active*p["hosting"]
        pay=monthly*(PRICE_M*0.041+0.30)+sum(c["n"]*(c["price"]*0.041+0.30)/12 for c in annual)+n_team*PRICE_T*0.035
        refund_cost=ref*4.0
        signups_hist.append(su)
        older=sum(signups_hist[:-3])
        free_mau=0.40*su+0.15*sum(signups_hist[-3:-1])+0.03*older
        free=free_mau*p["free_cost"]
        cogs=ai+host+pay+refund_cost+free
        gm=mrr-cogs
        opex=sum(step(m,s) for s in p["opex"].values())*1.0
        opex+= p.get("opex_add",0)
        indiv_mrr = mrr - n_team*PRICE_T
        affil = 0.30*p["affil_share"]*indiv_mrr*p.get("affil_mult",1)
        refc = round(net*p["ref_share"])*p["ref_credit"]
        opex += affil + refc
        netv=gm-opex
        cum_net+=netv
        cash+= cash_in - cogs - opex
        mins=min(mins,cash)
        if be is None and netv>0 and m>1: be=m
        rows.append(dict(scenario=p["name"],month=m,visitors=vis,signups=su,free_to_paid_rate=round(f2p,4),
            new_paid=ns+nt,churned=churned,active_paid=active,mrr=round(mrr),arr=round(mrr*12),cogs=round(cogs),
            gross_margin=round(gm),opex=round(opex),net=round(netv),
            _monthly=monthly,_annual=n_ann,_team=n_team,_founding=founding_sold,_cash=round(cash),_cum=round(cum_net),_freemau=round(free_mau),_ai=round(ai),_pay=round(pay),_affil=round(affil),_ref=round(refc)))
    return rows, dict(be=be, cum=round(cum_net), min_cash=round(mins), end_cash=round(cash))

cols=["scenario","month","visitors","signups","free_to_paid_rate","new_paid","churned","active_paid","mrr","arr","cogs","gross_margin","opex","net"]
allrows=[]; summ={}
for sc in (BASE,CONS,AGGR):
    r,s=run(sc); allrows+=r; summ[sc["name"]]=(r,s)
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"financial-model.csv"),"w",newline="") as fh:
    w=csv.DictWriter(fh,fieldnames=cols,extrasaction="ignore"); w.writeheader(); w.writerows(allrows)

def _summary():
    for name,(r,s) in summ.items():
        y1=sum(x["mrr"] for x in r[:12]); y2=sum(x["mrr"] for x in r[12:])
        print(f"{name:12s} M12 paid={r[11]['active_paid']:>5} MRR=${r[11]['mrr']:>7,}  M24 paid={r[23]['active_paid']:>5} "
              f"MRR=${r[23]['mrr']:>8,} ARR=${r[23]['arr']:>10,}  rev Y1=${y1:,} Y2=${y2:,}  "
              f"first positive month={s['be']}  cum net=${s['cum']:,}  min cash=${s['min_cash']:,}")

def _sensitivity():
    # sensitivity on base: +/-20%
    def m24(rows): return rows[-1]["arr"]
    base_rows,base_s=summ["base"]
    print("BASE M24 ARR",m24(base_rows),"cum",base_s["cum"])
    levers={
     "Traffic (visitors)":("vis_mult",),
     "Free-to-paid rate":("f2p_mult",),
     "Annual plan share":("annual_mult",),
     "Price realized (ARPU)":("price_mult",),
     "Teams seats sold":("team_mult",),
     "AI cost per tutor message":("cost_mult",),
    }
    for lab,(k,) in levers.items():
        out=[]
        for mult in (0.8,1.2):
            r,s=run(BASE,{k:mult}); out.append((m24(r),s["cum"]))
        print(lab, out)
    for lab,key in [("Monthly churn","churn_m"),("Annual renewal rate","renew_a"),("Visitor-to-signup rate","signup")]:
        out=[]
        for mult in (0.8,1.2):
            r,s=run(BASE,{key:BASE[key]*mult}); out.append((m24(r),s["cum"]))
        print(lab,out)
    for mult in (0.8,1.2):
        r,s=run(BASE,{"affil_mult":mult}); print("affiliate commissions",mult,m24(r),s["cum"])
    # tutor heavy usage: msgs 3x
    r,s=run(BASE,{"msgs":225}); print("msgs 3x",m24(r),s["cum"], r[-1]["cogs"], r[-1]["mrr"])
    r,s=run(BASE,{"msgs":75,"cost_msg":0.05}); print("opus-ish cost/msg 0.05",s["cum"], r[-1]["cogs"])

if __name__ == "__main__":
    _summary()
    if "--sensitivity" in sys.argv:
        _sensitivity()
