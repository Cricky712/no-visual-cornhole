from PIL import Image
import base64
P='../../people/'   # run from this folder
N='crickyhp dotion hoshi nahzty cizzor leelo blade aly steve chloe skeeter kimmy chief nix zelda jax dawson trixie monty'.split()
W,H=204,218
o=Image.new('RGBA',(W*10,H*8))
for i,n in enumerate(N):
    a=Image.open(P+f'art_{n}.webp').convert('RGBA'); w,h=a.width//5,a.height//4
    for k,(c,r) in enumerate([(0,0),(1,0),(2,1),(4,1)]):   # stand, stand (calm), cheer, back
        t=a.crop((c*w+4,r*h+4,c*w+w-4,r*h+h-4)).resize((W,H),Image.LANCZOS); j=i*4+k; o.paste(t,(j%10*W,j//10*H))
o.save('crew2.webp',quality=80,method=6)
