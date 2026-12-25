def village():
    # A carved music-box base. Keep the top clear for a moving train.
    snow, shadow, pearl = 0xc8e2ef, 0x819abc, 0xeaf7ff
    brass, brass_dark = 0xebbc70, 0xae7540
    teal, spruce, glow, brick = 0x173950, 0x175660, 0xffd376, 0x9e3f38
    ground = -.54
    for y, r0, r1, h, color in [
        (-.944, 1.55, 1.70, .07, brass_dark),
        (-.866, 1.69, 1.79, .09, teal),
        (-.801, 1.81, 1.81, .04, brass),
        (-.722, 1.80, 1.88, .12, spruce),
        (-.655, 1.91, 1.91, .025, brass),
        (-.591, 1.89, 1.95, .102, snow)
    ]:
        cone((0, y, 0), r0, r1, h, color, 48)
    for i in range(28):
        a = 2*math.pi*i/28
        box((1.847*math.sin(a), -.722, 1.847*math.cos(a)),
            (.042, .058, .022), glow if i%2 == 0 else brass, (0,a,0))

    def house(x, z, yaw, w, d, h, rise, color, trim, chapel=False):
        c,s = math.cos(yaw), math.sin(yaw)
        def p(u,y,v):
            return (x+c*u+s*v, ground+y, z+c*v-s*u)
        def block(u,y,v,dx,dy,dz,col):
            box(p(u,y,v), (dx,dy,dz), col, (0,yaw,0))
        def line(a,b,r,col):
            rod(p(*a),p(*b),r,col,6)

        block(0,h/2,0,w,h,d,color)
        block(0,.038,0,w+.028,.078,d+.028,shadow)
        block(0,h-.04,0,w+.025,.042,d+.025,trim)
        for side in (-1,1):
            for end in (-1,1):
                block(side*w*.49,h*.5,end*d*.49,.028,h,.028,trim)
            # Gabled loft, recessed side casements and projecting snow sills.
            tri(p(-side*w/2,h-.002,side*d/2),p(side*w/2,h-.002,side*d/2),
                p(0,h+rise,side*d/2),color)
            for v in (-d*.215,d*.215):
                block(side*(w/2+.004), h*.51, v, .017, h*.4, d*.21, trim)
                block(side*(w/2+.014), h*.51, v, .009, h*.34, d*.16, glow)
                block(side*(w/2+.021), h*.51, v, .009, .012, d*.17, trim)
            block(side*(w/2+.012),h*.297,0,.045,.019,d*.78,snow)

        # Snow-capped planks, built from triangles so the rake stays exact on rotated houses.
        rx, rz = w*.5+.058, d*.5+.06
        apex, low = h+rise, h-.058*rise/(w*.5)
        for side in (-1,1):
            def panel(height,col):
                a,b = p(0,apex+height,-rz),p(0,apex+height,rz)
                c0,d0 = p(side*rx,low+height,-rz),p(side*rx,low+height,rz)
                if side==1:
                    tri(a,b,c0,col); tri(c0,b,d0,col)
                else:
                    tri(a,c0,b,col); tri(c0,d0,b,col)
            panel(.027,snow)
            block(side*rx,low-.004,0,.038,.065,rz*2+.02,trim)
            block(side*rx,low+.028,0,.049,.035,rz*2+.035,pearl)
            for end in (-1,1):
                line((0,apex-.008,end*rz),(side*rx,low-.008,end*rz),.034,trim)
                line((0,apex+.031,end*rz),(side*rx,low+.031,end*rz),.023,pearl)
            # Tiny snow courses on the sloping roof.
            for fraction in (.37,.69):
                block(side*rx*fraction,apex+(low-apex)*fraction+.029,0,.022,.021,rz*2,pearl)
        block(0,apex+.027,0,.054,.048,rz*2+.052,pearl)

        f=d*.5
        for side in (-1,1):
            u=side*w*.301
            block(u,h*.5,f+.01,w*.232,h*.408,.028,trim)
            block(u,h*.5,f+.027,w*.178,h*.328,.014,glow)
            block(u,h*.5,f+.04,.014,h*.35,.012,trim)
            block(u,h*.53,f+.04,w*.19,.014,.012,trim)
            block(u,h*.29,f+.031,w*.248,.021,.065,pearl)
            block(u,h*.5,-f-.007,w*.151,h*.29,.024,glow)
        if not chapel:
            line((0,h+rise*.31,f),(0,h+rise*.31,f+.026),.047,brass)
            line((0,h+rise*.31,f+.026),(0,h+rise*.31,f+.036),.033,glow)
            block(0,h*.279,f+.013,w*.21,h*.558,.032,trim)
            block(0,h*.262,f+.032,w*.157,h*.515,.012,spruce if color==brick else brick)
            block(0,h*.402,f+.043,w*.098,h*.122,.013,glow)
            block(0,.027,f+.067,w*.27,.054,.137,snow)
            k=w*(.254 if yaw>0 else -.254)
            block(k,h+rise*.59,-d*.19,.084,rise*.83+.21,.091,brick)
            block(k,h+rise+.104,-d*.19,.106,.046,.111,trim)
            block(k,h+rise+.138,-d*.19,.112,.026,.117,pearl)

    house(-.819,-.395, .26,.565,.56,.594,.342,0xa34936,0x613632)
    house( .853,-.390,-.30,.556,.52,.471,.366,0x3b777a,0x233e4c)
    house(-.869, .493, .36,.501,.442,.350,.248,0x336f78,0x243c4f)
    house( .810, .507,-.38,.536,.458,.433,.243,brick,0x612931)
    house(0,-.542,0,.698,.855,.77,.40,0xe1ba8c,brass_dark,True)

    # Square bell tower with deep door, vaulted windows and a gilt finial.
    def tower(y,w,h,col):
        box((0,ground+y,-.056),(w,h,w),col)
    tower(.680,.334,1.36,0xefe1c4)
    tower(.055,.378,.104,shadow)
    tower(.21,.159,.421,brick)
    box((0,ground+.20,.117),(.153,.335,.037),teal)
    box((0,ground+.24,.141),(.011,.229,.012),brass)
    box((0,ground+.035,.17),(.279,.07,.138),snow)
    tower(1.012,.385,.077,spruce)
    tower(1.062,.414,.041,brass)
    tower(1.389,.427,.080,teal)
    tower(1.436,.466,.034,pearl)
    for side in (-1,1):
        for off in (-.063,.063):
            box((off,ground+1.215,-.056+side*.17),(.071,.183,.013),glow)
            box((side*.17,ground+1.215,-.056+off),(.013,.183,.071),glow)
    for r,z,col in [(.135,.131,teal),(.116,.145,brass),(.097,.150,glow)]:
        rod((0,ground+.763,z-.023),(0,ground+.763,z),r,col,16)
    for x,y in [(-.044,.051),(.052,.022)]:
        rod((0,ground+.763,.158),(x,ground+.763+y,.158),.009,teal,6)
    cone((0,ground+1.546,-.056),.306,.188,.20,spruce,8)
    cone((0,ground+1.638,-.056),.203,.193,.028,brass,8)
    cone((0,ground+1.917,-.056),.189,.014,.552,teal,8)
    for i in range(4):
        a=math.pi*.5*i
        rod((.187*math.cos(a),ground+1.66,-.056+.187*math.sin(a)),
            (0,ground+2.202,-.056),.009,brass,5)
    ball((0,ground+2.217,-.056),(.047,.047,.047),brass)
    rod((0,ground+2.236,-.056),(0,ground+2.406,-.056),.014,brass,6)
    rod((-.062,ground+2.339,-.056),(.062,ground+2.339,-.056),.014,brass,6)

    for x,z,h in [(-1.253,.046,.80),(1.266,.063,.664),(-.47,-1.064,1.20),
                  (.459,-1.074,1.33),(.91,-.936,.731),(-.90,-.96,.609),
                  (-.54,.014,.573),(.488,.016,.468),(.538,1.010,.583),
                  (-.605,.999,.43)]:
        pine(x,ground,z,h)
    for x in (-.355,.355):
        for z in (.356,1.084):
            rod((x,ground,z),(x,ground+.317,z),.016,teal,6)
            cone((x,ground+.034,z),.053,.031,.067,teal,8)
            cone((x,ground+.278,z),.029,.062,.034,brass,8)
            cone((x,ground+.345,z),.043,.057,.106,glow,6)
            cone((x,ground+.428,z),.077,.010,.060,teal,8)
            cone((x,ground+.451,z),.053,.001,.043,pearl,8)
