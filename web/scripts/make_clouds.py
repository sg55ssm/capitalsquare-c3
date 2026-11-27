import numpy as np, sys
from PIL import Image, ImageFilter
OUT=sys.argv[1]
def octave(w,h,gw,gh,r,blur):
    g=r.random((gh,gw)).astype(np.float32)
    im=Image.fromarray((g*255).astype(np.uint8)).resize((w,h),Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im,np.float32)/255
def fbm(w,h,base=3,oct=6,persist=0.5,seed=0):
    r=np.random.default_rng(seed); acc=np.zeros((h,w),np.float32); amp=1; tot=0
    for o in range(oct):
        gh=max(2,int(base*2**o)); gw=max(2,int(gh*w/h))
        acc+=octave(w,h,gw,gh,r,max(0.6,w/gw*0.35))*amp; tot+=amp; amp*=persist
    n=acc/tot
    return (n-n.min())/(n.max()-n.min())
def blur(a,s):
    return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s)),np.float32)/255
def cloud(w,h,cover,soft,seed,base=3,persist=0.5,lightdir=(0,-1)):
    n=fbm(w,h,base=base,persist=persist,seed=seed)
    d=np.clip((n-cover)/soft,0,1); d=d*d*(3-2*d)  # smoothstep
    # self-shadow: density sampled toward the light -> thicker = darker underside
    sh=int(h*0.018)
    toward=np.roll(blur(d,6),sh*lightdir[1],axis=0)
    shade=np.clip(1.0-0.55*np.clip(toward-d*0.6,0,1)-0.25*(1-blur(d,20)),0.5,1)
    hi=np.array([255,255,255],np.float32); lo=np.array([176,190,212],np.float32)
    col=lo[None,None,:]*(1-shade[...,None])+hi[None,None,:]*shade[...,None]
    a=np.clip(d*1.15,0,1)
    return Image.fromarray(np.dstack([col,a*255]).astype(np.uint8),'RGBA')
W,H=2400,1500
cloud(W,H,0.42,0.30,11,base=2,persist=0.48).save(f'{OUT}/cloud-a.webp',quality=82)
cloud(W,H,0.52,0.26,23,base=3,persist=0.52).save(f'{OUT}/cloud-b.webp',quality=82)
# sky with cumulus for building backdrop
y=np.linspace(0,1,H)[:,None]
top=np.array([31,88,160],np.float32); hor=np.array([170,205,234],np.float32)
t=y**0.9
sky=np.zeros((H,W,3),np.float32)
for c in range(3): sky[:,:,c]=top[c]*(1-t)+hor[c]*t
skyim=Image.fromarray(sky.astype(np.uint8)).convert('RGBA')
cu=cloud(W,H,0.50,0.22,5,base=2,persist=0.5)
arr=np.asarray(cu).copy()
band=np.clip(np.exp(-((y-0.55)/0.28)**2)*1.0+0.15,0,1)
arr[:,:,3]=(arr[:,:,3]*band).astype(np.uint8)
skyim=Image.alpha_composite(skyim,Image.fromarray(arr,'RGBA'))
wi=cloud(W,H,0.58,0.30,41,base=4,persist=0.45)
a2=np.asarray(wi).copy(); a2[:,:,3]=(a2[:,:,3]*0.45*np.clip(1.2-y,0,1)).astype(np.uint8)
skyim=Image.alpha_composite(skyim,Image.fromarray(a2,'RGBA'))
skyim.convert('RGB').save(f'{OUT}/sky-day.webp',quality=86)
print('ok')
