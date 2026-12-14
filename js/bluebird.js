// A single bluebird visits visible perches as the reader moves through the page.
(() => {
    const root = document.documentElement;
    const pet = document.getElementById('bluebird');
    const canvas = pet.querySelector('canvas');
    const scene = document.getElementById('campus');
    const strip = scene.querySelector('canvas');
    const toggle = document.getElementById('birdToggle');
    const small = matchMedia('(max-width:760px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!canvas.getContext('2d')) return;

    const ink = '#162643';
    const colors = {
        k:ink, n:'#203f80', b:'#3975d4', c:'#74bdf2', l:'#bae6ff',
        w:'#fffef0', f:'#fbdba5', r:'#cc422e', o:'#ff7d33', y:'#ffce46', a:'#aa551f'
    };
    function art(canvas) {
        const ctx = canvas.getContext('2d');
        const box = (x,y,w,h,color) => {
            ctx.fillStyle = color;
            ctx.fillRect(Math.round(x), Math.round(y), w, h);
        };
        function sprite(x,y,rows) {
            rows.forEach((line,j) => {
                for (let i = 0; i < line.length; i++) {
                    if (line[i] !== '.') box(x+i,y+j,1,1,colors[line[i]]);
                }
            });
        }
        return {ctx,box,sprite};
    }

    // Shared pixel palette and 21 × 20 resting sprite.
    const bird = [
        '........kk..kk.......',
        '........kbkkbkkk.....',
        '.......kccbcbbcbk....',
        '......kclccbbbbbck...',
        '.....kccbbbbbbwwwk...',
        '.....kcbbbbbwwwkwk...',
        '.....kbbbbbbwwkkwkk..',
        '.....knbbbbbwwkkwkyk.',
        '...kkknbbccwwwwwkyyyk',
        '..krorrknwwwoowwwkkk.',
        'kkrooorkrrrrrrrork...',
        'krrkknbbkoooooork....',
        '.kk.kccbbkkkkkkfwk...',
        'kkkklccbbbnkwwwwwk...',
        'kcbbkbbbnkkwwwwwwk...',
        '.knnbkkkkllwwwwwk....',
        '..kkknbbbcllwwwk.....',
        '.....kkkkkkkkkk......',
        '.......a....a........',
        '.......aa...aa.......'
    ];
    const star = [
        '....a....','...aya...','...awa...','aaawwyaaa',
        '.aywwwya.','..ayyya..','..ayoya..','.aya.aya.','.aa...aa.'
    ];
    const icons = {
        news: [
            '.........rr...',
            '........rwor..',
            '.kkkkkkkrorrk.',
            'kwwwwwwwwrrrwk',
            'klwwwwwwwwwclk',
            'kclwwwwwwwlcbk',
            'kbclwwwwwlcbnk',
            'klbclwwwlcbblk',
            'kwlbckkkcblwwk',
            'kwwlbcccbwwwlk',
            'kwwwwllwwwwllk',
            'klllllllllllck',
            '.kkkkkkkkkkkk.',
        ],
        publications: [
            '...kkkkkkkkkk.',
            '..krooooorrrk.',
            '..krkkkkkkkk..',
            '..krkwwwwwwk..',
            '...kkkkkkkkkk.',
            '.kkcccccccccck',
            'kbbkkkkkkkkkbk',
            'kkkwwwwwwwwlbk',
            'kbbllllllllcbk',
            '.kkkkkkkkkkkk.',
            '..kyyyyyyyook.',
            '..kakkkkkkkk..',
            '..kokwwwwwwk..',
            '...kkkkkkkkkk.'
        ],
        industry:[
            '.....kkkk.....','....kffffk....','....k.kk.k....','.kkkkkkkkkkkk.',
            'kaooooooooooak','koyoooooooorok','kaooooooooooak','kkkaaaaaaaakkk',
            'kookkkyykkkook','kookokffkokook','kookkkkkkkkook','kaaaaaaaaaaaak','.kkkkkkkkkkkk.'
        ],
        education:[
            '......kk......','....kkbbkk....','..kkccbbbbkk..','kkccbbbbbbnnkk',
            'kbbbbbbbbnnnnk','.kknnbbnnnnkk.','..bkkknnnkk.y.','..kbbkkkknk.y.',
            '..kbbbbnnnk.a.','..kknnbnnkk.y.','....kkkkk..yyy','...........ooo'
        ],
        services:[
            '.kkkkkkkkkk...', '.kwwwwwwwkkk..', '.kwbbbbbkwfk..', '.kwwwwwwkkkk..',
            '.kwccccwwwwk..', '.kwwwwwwwwwk..', '.kwcccwwwkkk..', '.kwwwwwkkookk.',
            '.kwcccwkyywok.', '.kwwwwwkoyook.', '.klllllkkookk.',
            '.kkkkkkkkrkk..', '........krkrk.', '........k.k.k.'
        ]
    };
    function campus(canvas) {
        const {ctx,box} = art(canvas);
        const w = canvas.width, h = canvas.height;
        const ground = h - 7;
        const tower = Math.round(w * .62);
        const night = root.dataset.theme === 'dark';
        const palette = night ? {
            cloud:'#64689a', light:'#a9a1c9',
            far:'#485080', leaves:['#132846','#1d405c','#2c5a72','#447b8d'],
            grass:['#152e4a','#295470','#497985'], bark:'#12233e', roof:'#213353', roofLight:'#3b5870',
            brick:'#5e4460', shade:'#392e50', tile:'#875875', stone:'#b69892', trim:'#e4c6a5',
            window:'#ffc46b', path:'#575572', soil:'#36344e'
        } : {
            cloud:'#cee7f5', light:'#fffdf3',
            far:'#95babe', leaves:['#285564','#388272','#68aa76','#aad777'],
            grass:['#386865','#74ae69','#bddf78'], bark:'#524158', roof:'#3c566f', roofLight:'#6387a5',
            brick:'#c97454', shade:'#9d5142', tile:'#e79665', stone:'#eed6ae', trim:'#fff2ca',
            window:'#405477', path:'#eacc98', soil:'#bb875e'
        };
        const p = palette;
        let seed = 197;
        const rnd = n => {
            seed = (seed * 16807) % 2147483647;
            return Math.floor(seed*n/2147483647);
        };
        function blob(x,y,r,c) {
            for (let j=-r; j<=r; j++) {
                const reach = Math.round(Math.sqrt(r*r-j*j)*.5)*2;
                box(x-reach,y+j,reach*2+1,1,c);
            }
        }
        function cloud(x,y) {
            for (let i=0;i<2;i++) {
                const col = i ? p.light : p.cloud;
                box(x,y-i*2,49,3,col);
                box(x+6,y-4-i*2,36,5,col);
                box(x+11,y-8-i*2,13,4,col);
                box(x+14,y-10-i*2,7,2,col);
                box(x+26,y-6-i*2,9,3,col);
                box(x+52,y-i*2+1,5,2,col);
            }
        }
        ctx.clearRect(0,0,w,h);
        cloud(Math.round(w*.73),31);
        if (w>360) cloud(tower-120,35);
        if (night) {
            for (let i=0;i<35;i++) box(rnd(w),rnd(48),1,1,p.trim);
            blob(Math.round(w*.3),22,7,'#ffe6a0');
            blob(Math.round(w*.3)+3,20,6,getComputedStyle(root).getPropertyValue('--paper').trim());
        }
        // A distant tree line and brick halls flank the clock tower.
        for (let x=-2;x<w+12;x+=7) blob(x,ground-19-rnd(5),5+rnd(7),p.far);
        box(0,ground-19,w,21,p.grass[1]);
        function hall(x,y,width) {
            box(x,y,width,ground-y-9,p.brick);
            box(x+width-6,y,6,ground-y-9,p.shade);
            for(let i=0;i<10;i++) box(x-3+i,y-i-1,width+6-i*2,1,i===9?p.roofLight:p.roof);
            box(x-2,y,width+4,2,p.trim);
            box(x,y+2,width,1,p.shade);
            for(let col=x+4;col<=x+width-7;col+=9) {
                for(let j=y+5;j<ground-16;j+=10) {
                    box(col,j,4,6,p.shade);
                    box(col,j,3,5,night && rnd(4)===0 ? p.roof : p.window);
                    box(col-1,j+6,5,1,p.stone);
                    box(col,j+2,3,1,p.shade);
                }
            }
        }
        hall(tower-71,ground-39,139);
        hall(tower+38,ground-33,55);
        hall(tower-96,ground-35,54);
        const top = ground-62;
        const t = (x,y,width,height,color)=>box(tower+x,top+y,width,height,color);
        t(-14,0,28,ground-top-10,p.brick);
        t(9,0,5,ground-top-10,p.shade);
        for(let i=0;i<72;i++) t(-13+rnd(23),1+rnd(ground-top-13),2,1,i%2?p.tile:p.shade);
        t(-16,-2,32,3,p.stone); t(-17,-3,34,2,p.trim);
        for(let j=-14;j<=11;j+=5) t(j,-6,3,4,p.brick);
        for(let j of [-14,11]) {
            t(j,-8,3,ground-top-2,p.tile);
            t(j-1,-9,5,2,p.trim); t(j,-11,3,2,p.roof);
        }
        t(-16,17,32,2,p.stone);
        blob(tower,top+8,7,p.shade); blob(tower,top+8,6,p.trim);
        t(0,4,1,5,p.roof); t(1,8,3,1,p.roof);
        for(let k=-8;k<=7;k+=6) {
            t(k,23,4,ground-top-34,p.shade); t(k+1,24,2,ground-top-36,p.window);
            t(k,29,4,1,p.brick);
        }
        function tree(x,base,size) {
            const y=base-size;
            box(x-2,y,5,size,p.bark);
            box(x-1,y,1,size,p.shade);
            for(let i=0;i<5;i++) box(x-1-i,y+6+i,3+i*2,1,p.bark);
            const r=Math.floor(size*.34);
            for(const [dx,dy] of [[-r,3],[r,4],[0,-r],[0,2]]) {
                const tx=x+dx,ty=y+dy;
                blob(tx,ty,r+2,p.leaves[0]);
                blob(tx-1,ty-2,r+1,p.leaves[1]);
                blob(tx-2,ty-4,r-1,p.leaves[2]);
                for(let u=0;u<14;u++) {
                    const a=tx-r+rnd(2*r),b=ty-r+rnd(r+2);
                    box(a,b,2+rnd(3),2,p.leaves[1+rnd(3)]);
                }
            }
        }
        for(let x=-1;x<w+25;x+=15+rnd(10)){
            if(Math.abs(x-tower)<48 || (x>w*.09 && x<w*.37)) continue;
            tree(x,ground-7-rnd(6),13+rnd(12));
        }
        tree(tower-51,ground-7,22); tree(tower+57,ground-8,26);
        for(let x=-6;x<w+6;x+=7){
            const r=3+rnd(6);
            blob(x,ground-3,r,p.leaves[1]);
            blob(x-1,ground-4,r-1,p.leaves[2]);
        }
        for(let x=tower-132;x<w;x+=97) {
            if(Math.abs(x-tower)<25) continue;
            box(x,ground-22,2,21,p.bark); box(x-1,ground-5,4,5,p.bark);
            box(x-2,ground-27,6,7,p.bark); box(x-1,ground-26,4,4,'#ffed93');
            box(x-3,ground-28,8,1,p.bark); box(x,ground-30,2,2,p.bark);
        }
        box(0,ground-3,w,4,p.grass[1]);
        box(0,ground,w,h-ground,p.soil);
        box(0,ground,w,2,p.grass[0]);
        box(0,ground-1,w,1,p.grass[2]);
        box(0,ground+2,w,h-ground-5,p.path);
        for(let i=0;i<w;i++){
            const x=rnd(w);
            box(x,ground-2-rnd(6),2,2,p.grass[rnd(3)]);
            if(i%10===0) box(x,ground-4-rnd(3),2,2,i%20?p.trim:'#ff9c46');
        }
        const x=Math.round(w*.2);
        for(let j=0;j<2;j++) {
            const left=x-11+j*2, top=ground-6*(j+1);
            box(left,top,21,7,ink);
            box(left+1,top+1,19,5,j?colors.b:colors.r);
            box(left+3,top+2,17,3,colors.w);
        }
    }

    const heart = [
        '.rrr.rrr.','roworooor','rowooooor','rooooooor','.rooooor.',
        '..rooor..','...ror...','....r....'
    ];
    const note = ['...kkkk','...kbbk','...k..k','...k..k','...k.kk','.kkk.kk','kbbk...','.kk....'];
    const shine = ['..y..','..y..','yywyy','..y..','..y..'];
    const wings = [
        ['kk........','kck.......','kcckk.....','.klcckk...','.kllccbk..','..kbccbbk.','...kbbbbbk','....knnbbk','......kkk.'],
        ['.kkkkkkk..','kllcccbkk.','.kcccbbbbk','..kkbbbnkk','....kkkk..'],
        ['.....kkkk.','...kkbbcbk','..kbbcccbk','.kbcccllk.','.kcccllk..','kcllkkk...','kkkk......']
    ];
    const brush = art(canvas);
    function paint(pose,frame=0) {
        const {ctx,box,sprite} = brush;
        ctx.clearRect(0,0,26,24);
        sprite(2,4,bird.slice(0,18));
        if (pose==='fly') {
            const wing = [0,1,2,1][frame%4];
            sprite(3,[6,12,14][wing],wings[wing]);
            box(9,22,2,1,colors.a);
            box(14,22,2,1,colors.a);
        } else {
            sprite(2,22,bird.slice(18));
            if (pose==='blink') {
                box(16,9,3,3,colors.w); box(16,11,3,1,ink);
            }
            if (pose==='read') {
                box(14,9,6,1,ink); box(15,10,1,3,ink);
                box(19,10,1,3,ink); box(16,13,3,1,ink);
            }
            if (pose==='wave') sprite(3,7,wings[0]);
            if (pose==='hello') sprite(20,0,shine);
        }
    }

    // Coordinates are the bird's feet. Use the actual heading and toolbar positions
    // so wrapping, sticky navigation and year filters do not put it over a link.
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const marks = {};
    for (const [id,rows] of Object.entries(icons)) {
        const icon = document.createElement('button');
        const img = document.createElement('canvas');
        const heading = document.querySelector('#'+id+' h2');
        icon.className = 'pixel-icon';
        icon.title = 'Call the bluebird';
        icon.setAttribute('aria-label','Call the bluebird to '+heading.textContent);
        img.width = img.height = 14;
        img.setAttribute('aria-hidden','true');
        art(img).sprite(0,Math.floor((14-rows.length)/2),rows);
        icon.append(img);
        heading.append(icon);
        marks[id] = icon;
        icon.addEventListener('click',()=>summon(id));
    }
    function perches() {
        const width=root.clientWidth, height=innerHeight;
        const smallScreen=small.matches;
        const rail=rect('.rail'), logo=rect('.mark'), photo=rect('.profile-photo');
        const name=rect('h1 em'), yard=strip.getBoundingClientRect();
        const stops=[];
        const half=pet.offsetWidth/2, tall=pet.offsetHeight;
        function add(id,x,y,dir,edge=rail.bottom) {
            if (x<half || x>width-half || y-tall<edge || y>height-3) return;
            stops.push({id,x:Math.round(x),y:Math.round(y),dir});
        }
        add('photo',photo.right-3,photo.bottom+5,-1);
        add('name',name.right-name.width*.14,name.top+name.height*.34,1);
        for (const [id,icon] of Object.entries(marks)) {
            const b=icon.getBoundingClientRect();
            if (b.top<rail.bottom || b.bottom>height) continue;
            const section=rect('#'+id);
            let x=b.right+half+12, y=b.bottom+4;
            if (id==='publications') {
                const tabs=rect('.views');
                const end=smallScreen ? section.right : tabs.left;
                if (end-b.right>half*2+12) {
                    x=(b.right+end)/2;
                    y=Math.max(b.bottom+6,rail.bottom+tall);
                } else {
                    x=section.right-half;
                    y=b.top-6;
                }
            } else if (id==='news' && !smallScreen) {
                x=section.left+42;
                y=b.bottom+130;
            } else if (id==='news' && x+half>rect('#newsControls').left) {
                x=section.left+40; y=section.top;
            } else if ((id==='education' || id==='services') && width>=900) {
                x=section.left+90; y=b.bottom+74;
            } else if (x+half>section.right) {
                x=section.right-half+8;
            }
            add(id,x,y,-1);
        }
        add('books',yard.left+yard.width*.2,yard.top+yard.height*71/90,1);
        add('lawn',yard.left+yard.width*.36,yard.top+yard.height*83/90,1);
        if (smallScreen) {
            const menu=rect('#tocToggleBtn');
            if (logo.left-menu.right>half*2+2) add('nav',(menu.right+logo.left)/2,rail.bottom-4,1,0);
        } else {
            const gap=rect('#tocNav').left-logo.right;
            if (gap>half*2) add('nav',logo.right+Math.min(74,gap/2),rail.bottom-4,1,0);
        }
        return stops;
    }

    let position, target, frameId, timer, blinkTimer, scrollTimer, reactionTimer;
    let flight, clicks=0, resting='rest', hovering=false, enabled=true;
    const pick = (stops,id) => stops.find(s=>s.id===id);
    const canMove = () => !reduced.matches && !document.hidden && enabled;
    const busy = () => !!document.querySelector('dialog[open],#tocNav.open');
    function place(x,y,dir,angle=0) {
        position={x,y,dir};
        pet.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-100%)';
        canvas.style.transform='rotate('+angle+'deg) scaleX('+dir+')';
    }
    function mote(rows,x,y,size,dx,dy,duration) {
        const bit=document.createElement('canvas');
        bit.width=rows[0].length; bit.height=rows.length;
        bit.className='bird-particle';
        bit.setAttribute('aria-hidden','true');
        bit.style.cssText='width:'+size+'px;left:'+(x-size/2)+'px;top:'+(y-size/2)+'px';
        art(bit).sprite(0,0,rows);
        document.body.append(bit);
        if (reduced.matches) {
            setTimeout(()=>bit.remove(),710);
        } else {
            const motion=bit.animate([
                {opacity:1,transform:'scale(.7)'},
                {opacity:1,transform:'translate('+dx*.7+'px,'+dy*.63+'px) scale(1.1)',offset:.55},
                {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.8)'}
            ],{duration,easing:'ease-out'});
            motion.onfinish=()=>bit.remove();
        }
    }
    function react(rows) {
        const {x,y,dir}=position;
        const high=y-pet.offsetHeight;
        const side=x<70 ? 1 : x>innerWidth-70 ? -1 : dir;
        const start=high<45 ? y-19 : high+4;
        mote(rows,x+19*side,start,19,12*side,high<45?-12:-34,1100);
        if (!reduced.matches) {
            mote(shine,x+7*side,start+3,12,-13*side,-25,840);
            mote(shine,x+26*side,start+13,10,21*side,-10,690);
        }
    }
    function schedule(delay=14500+Math.random()*7500) {
        clearTimeout(timer);
        if (!canMove()) return;
        timer=setTimeout(()=>{
            if (busy() || hovering || pet.matches(':focus-visible')) return schedule(4000);
            const spots=perches().filter(p=>p.id!=='nav' && p.id!==target);
            if (!spots.length) return schedule();
            const next=target==='photo' ? pick(spots,'name') : null;
            fly(next || spots[Math.floor(Math.random()*spots.length)]);
        },delay);
    }
    function blink() {
        clearTimeout(blinkTimer);
        if (!canMove()) return;
        blinkTimer=setTimeout(()=>{
            if (!flight && !hovering && !busy() && resting==='rest') {
                paint('blink');
                blinkTimer=setTimeout(()=>{ if(!flight) paint(resting); blink(); },155);
            } else blink();
        },3200+Math.random()*4100);
    }
    function stopFlight() {
        cancelAnimationFrame(frameId);
        flight=null;
        pet.removeAttribute('data-flying');
    }
    function settle(to,arrival) {
        stopFlight();
        target=to.id;
        pet.dataset.perch=target;
        place(to.x,to.y,to.dir);
        resting=target==='books'||target==='publications' ? 'read' : 'rest';
        paint(resting);
        if (arrival) react(arrival);
        schedule();
    }
    function fly(to,arrival) {
        if (!enabled || !to) return;
        clearTimeout(timer);
        clearTimeout(reactionTimer);
        stopFlight();
        target=to.id;
        if (!position || !canMove()) return settle(to,arrival);
        const from=position;
        const length=Math.hypot(to.x-from.x,to.y-from.y);
        const duration=Math.min(1680,540+length*1.25,230+length*5);
        const arc=Math.min(134,46+length*.14,length*.55);
        const side=to.x>from.x ? 1 : -1;
        flight={to};
        pet.dataset.flying='';
        const start=performance.now();
        let flap=-1, trail=0;
        function step(now) {
            const t=Math.min(1,Math.max(0,(now-start)/duration));
            if (t>=1) return settle(flight.to,arrival);
            const ease=t*t*(3-2*t);
            const lift=Math.sin(t*Math.PI);
            const wave=Math.sin(t*Math.PI*4);
            const dest=flight.to;
            let x=from.x+(dest.x-from.x)*ease;
            if (Math.abs(dest.x-from.x)<110) x+=lift*Math.min(50,length*.35)*(from.x>innerWidth/2?-1:1);
            const base=from.y+(dest.y-from.y)*ease;
            const y=base-Math.min(arc,base-pet.offsetHeight-3)*lift+wave*lift*8;
            place(x,y,side,side*(-9*Math.cos(t*Math.PI)+wave*4));
            const wing=Math.floor((now-start)/76);
            if (wing!==flap) { paint('fly',wing); flap=wing; }
            if (now-trail>105 && t>.08 && t<.92) {
                mote(shine,x-16*side,y-14,8,-11*side,12,395);
                trail=now;
            }
            frameId=requestAnimationFrame(step);
        }
        frameId=requestAnimationFrame(step);
    }
    function summon(id) {
        if (!enabled) show(true);
        const stops=perches();
        const spot=pick(stops,id) || stops[0];
        clearTimeout(scrollTimer);
        fly(spot,icons[id] || heart);
    }
    pet.addEventListener('click',()=>{
        const rows=[heart,note,star][clicks++%3];
        if (flight) stopFlight();
        clearTimeout(scrollTimer);
        clearTimeout(timer);
        clearTimeout(reactionTimer);
        react(rows);
        paint('wave');
        reactionTimer=setTimeout(()=>{
            const spots=perches();
            const alternatives=spots.filter(s=>s.id!==target && s.id!=='nav');
            const preferred={photo:'name',name:'news',news:'publications',books:'lawn',lawn:'books'};
            const next=pick(alternatives,preferred[target]) || alternatives[0] ||
                spots.find(s=>s.id!==target) || spots[0];
            if (next) fly(next,shine);
        },430);
    });
    pet.addEventListener('pointerenter',e=>{
        if (e.pointerType!=='mouse') return;
        hovering=true;
        if (!flight) paint('hello');
    });
    pet.addEventListener('pointerleave',()=>{
        hovering=false;
        if (!flight) paint(resting);
    });
    scene.addEventListener('click',()=>summon(target==='books'?'lawn':'books'));

    // Keep viewport coordinates when the document moves underneath the bird.
    // A scrolling page can invalidate several destinations in a single gesture.
    function hover() {
        if (flight?.hover || !canMove() || !position) return;
        stopFlight();
        clearTimeout(timer);
        const from=position;
        const start=performance.now();
        flight={hover:true};
        pet.dataset.flying='';
        delete pet.dataset.perch;
        let flap=-1;
        function step(now) {
            const elapsed=now-start;
            const wing=Math.floor(elapsed/76);
            if (wing!==flap) { paint('fly',wing); flap=wing; }
            const bob=4*Math.sin(elapsed/135);
            place(from.x,from.y-bob,from.dir);
            frameId=requestAnimationFrame(step);
        }
        step(start);
    }
    function sync(initial=false) {
        if (!enabled || document.hidden) return;
        const stops=perches();
        const home=pick(stops,target);
        const campusStop=pick(stops,'books');
        if (!stops.length) return;
        const next=campusStop && target!=='lawn' ? campusStop :
            (home && target!=='nav' ? home : stops[0]);
        if (initial || !position || reduced.matches) return settle(next);
        const previous=flight?.to || position;
        const delta=Math.hypot(next.x-previous.x,next.y-previous.y);
        if (flight?.hover || target!==next.id || delta>24) {
            if (Math.hypot(next.x-position.x,next.y-position.y)<8) settle(next);
            else fly(next);
        } else if (flight) {
            flight.to=next;
        } else {
            place(next.x,next.y,next.dir);
        }
    }
    let scrolling=false;
    function onScroll() {
        if (!enabled || scrolling) return;
        scrolling=true;
        requestAnimationFrame(()=>{
            scrolling=false;
            if (!enabled) return;
            if (!flight?.hover) {
                const here=pick(perches(),target);
                const last=flight?.to || position;
                if (!here || !last || Math.hypot(here.x-last.x,here.y-last.y)>24) hover();
                else if (flight) flight.to=here;
                else place(here.x,here.y,here.dir);
            }
            clearTimeout(scrollTimer);
            scrollTimer=setTimeout(()=>sync(),110);
        });
    }
    function drawCampus() {
        strip.width=small.matches?246:508;
        campus(strip);
    }
    function show(visible) {
        enabled=visible;
        stopFlight();
        clearTimeout(timer); clearTimeout(blinkTimer);
        clearTimeout(reactionTimer); clearTimeout(scrollTimer);
        pet.hidden=!enabled;
        toggle.textContent=enabled?'Hide bird':'Show bird';
        for (const icon of [...Object.values(marks),scene]) {
            icon.disabled=!enabled;
            if (icon!==scene) icon.title=enabled?'Call the bluebird':'';
        }
        if (enabled) {
            target=null;
            sync(true);
            blink();
            schedule(3800);
        }
    }
    toggle.addEventListener('click',()=>{
        show(!enabled);
        try { localStorage.setItem('bluebird',enabled?'on':'off'); } catch {}
    });
    scene.hidden=toggle.hidden=false;
    drawCampus();
    try { enabled=localStorage.getItem('bluebird')!=='off'; } catch {}
    show(enabled);
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',()=>sync());
    new ResizeObserver(()=>sync()).observe(document.querySelector('main'));
    new MutationObserver(drawCampus).observe(root,{attributes:true,attributeFilter:['data-theme']});
    small.addEventListener('change',()=>{drawCampus(); sync();});
    reduced.addEventListener('change',()=>show(enabled));
    document.addEventListener('visibilitychange',()=>{
        if (document.hidden) {
            stopFlight(); clearTimeout(timer); clearTimeout(blinkTimer); clearTimeout(reactionTimer);
        } else if (enabled) {
            paint(resting);
            sync(); blink(); schedule();
        }
    });
})();
