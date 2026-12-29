{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* header */
const top=$('.top'),menu=$('.menu');
const stick=()=>top.classList.toggle('stuck',scrollY>40);
addEventListener('scroll',stick,{passive:true});stick();
const setMenu=o=>{top.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};
menu.onclick=()=>setMenu(!top.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&top.classList.contains('open')){setMenu(false);menu.focus()}});
$$('.sheet a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

/* before / after */
$$('.ba').forEach(b=>{const i=$('input',b),f=()=>b.style.setProperty('--x',i.value+'%');i.addEventListener('input',f);f()});

/* photo viewer */
const gal=$$('.gal button');
if(gal.length){
  const d=document.createElement('dialog');d.className='zoom';d.setAttribute('aria-label','Photo');
  d.innerHTML='<img alt=""><form method="dialog"><span></span><button class="btn rose">Close</button></form>';
  document.body.append(d);
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  gal.forEach(g=>g.onclick=()=>{const m=$('img',g),t=$('img',d);t.src=g.dataset.full;t.alt=m.alt;$('span',d).textContent=m.alt;d.showModal()});
}

/* sold homes filter */
const grid=$('#homes');
if(grid){
  const cards=$$('.home-card',grid),sel=$$('.filters select'),tabs=$$('.tabs button'),out=$('#count');let side='all';
  const run=()=>{
    const v=Object.fromEntries(sel.map(s=>[s.name,s.value]));let n=0;
    cards.forEach(c=>{const d=c.dataset,p=+d.price,[lo,hi]=(v.price||'0-99999999').split('-').map(Number);
      const ok=(side==='all'||d.side===side)&&(!v.community||d.community===v.community)&&p>=lo&&p<hi&&(!v.beds||+d.beds>=+v.beds)&&(!v.baths||+d.baths>=+v.baths)&&(!v.type||d.type===v.type);
      c.hidden=!ok;c.style.display=ok?'':'none';n+=ok});
    out.textContent=n?`Showing ${n} of ${cards.length} properties`:'No properties match. Try widening a filter.';
  };
  tabs.forEach(t=>t.onclick=()=>{side=t.dataset.side;tabs.forEach(x=>x.setAttribute('aria-pressed',x===t));run()});
  sel.forEach(s=>s.onchange=run);run();
}

/* inquiry forms: same fields, rules and email delivery as the current site */
const MAIL='heather@estatealley.com',TEL='513-305-0102';
const T=(n,label,o={})=>({n,label,...o}),S=(n,label,opts,o={})=>({n,label,opts,...o});
const req=m=>v=>v?'':m,one=req('Please choose one');
const email=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':'Please enter a valid email';
const phone=v=>/^[\d\s()+.-]{7,20}$/.test(v)?'':'Please enter a valid phone number';
const F=T('firstName','First name',{ac:'given-name',max:60,ok:req('Please enter your first name'),out:'First name'}),
L=T('lastName','Last name',{ac:'family-name',max:60,ok:req('Please enter your last name'),out:'Last name'}),
E=T('email','Email',{type:'email',ac:'email',max:255,ok:email,out:'Email'}),
P=T('phone','Phone',{type:'tel',ac:'tel',max:20,ok:phone,out:'Phone'}),
C=S('contactMethod','Preferred contact method',['Email','Phone','Text'],{ok:one,out:'Preferred contact'}),
M=(label,ok,rows=4)=>T('message',label,{area:rows,max:2000,ok,opt:!ok,wide:1,out:'Message'}),
SMS={n:'smsConsent',check:1,out:'SMS consent'},
WHEN=a=>['0–3 months','3–6 months','6–12 months',a];
const NOTE='Your information is sent only to Estate Alley Group and used solely to respond to your inquiry. We never sell or share it.';
const std={done:['Thank you — your message was sent.','An Estate Alley Group agent will reach out using your preferred contact method.'],note:NOTE,fail:"We couldn't send your message right now."};
const full=d=>`${d.firstName} ${d.lastName}`;
const FORMS={
contact:{...std,h:'Send us a message',p:"Tell us what you're looking for and we'll be in touch.",sub:d=>'Website inquiry: '+full(d),cta:'Send My Message',f:[S('interest',"I'm interested in",['Buying','Selling','Investing','Joining the Team','General Inquiry'],{ok:one,wide:1,out:'Interested in'}),F,L,E,P,C,M('Message *',req('Please add a short message')),SMS]},
valuation:{...std,h:'Request a free home valuation',p:'A complimentary, no-obligation estimate based on current local sales.',sub:d=>'Free home valuation request: '+full(d),cta:'Request My Free Valuation',f:[T('address','Property address',{wide:1,ac:'street-address',max:200,ok:v=>v.length<5?'Please enter the property address':'',out:'Property address'}),F,L,E,P,S('timeline','When are you thinking of selling?',WHEN('Just curious'),{ok:one,out:'Timeline'}),C,M('Message'),SMS]},
buyer:{...std,h:'Schedule a buyer consultation',p:'Talk through neighborhoods, budget and timing with an agent.',sub:d=>'Buyer consultation request: '+full(d),cta:'Schedule My Consultation',f:[F,L,E,P,T('areas','Areas of interest',{ph:'e.g. Mason, West Chester',max:200,ok:req('Which areas interest you?'),out:'Areas of interest'}),T('budget','Budget',{opt:1,ph:'e.g. $400K–$500K',max:60,out:'Budget'}),S('timeline','Timeline',WHEN('Just exploring'),{ok:one,out:'Timeline'}),C,M('Message'),SMS]},
firsttime:{...std,sub:d=>"First-time homebuyer consultation request: "+full(d),cta:"Schedule My Consultation",f:[F,L,E,P,T("areas","Areas of interest",{ph:"e.g. Mason, West Chester",max:200,ok:req("Which areas interest you?"),out:"Areas of interest"}),T("budget","Budget",{opt:1,ph:"e.g. $400K–$500K",max:60,out:"Budget"}),S("timeline","Timeline",WHEN("Just exploring"),{ok:one,out:"Timeline"}),C,T("propertyType","What kind of property are you interested in?",{opt:1,ph:"Single family, condo, etc.",wide:1,max:200,out:"Property type"}),S("buyingProcessInfo","Are you seeking information on the buying process? <small>(optional)</small>",["Yes","No","Not sure"],{wide:1,out:"Seeking information on the buying process?"}),M("Message"),SMS]},
showing:{...std,h:'Request a property showing',p:"Share the address or MLS number and when you'd like to see it.",sub:d=>'Property showing request: '+full(d),cta:'Request a Showing',f:[T('property','Property address or MLS #',{wide:1,max:200,ok:v=>v.length<3?'Which property or MLS #?':'',out:'Property'}),F,L,E,P,T('when','Preferred days/times',{opt:1,max:120,out:'Preferred days/times'}),C,M('Message'),SMS]},
question:{...std,h:'Ask a real estate question',p:"No question is too small — we're happy to help.",sub:d=>'Real estate question: '+full(d),cta:'Ask My Question',f:[F,L,E,P,C,M('Your question *',req('Please enter your question')),SMS]},
join:{done:['Thank you — your inquiry was sent.','Heather will reach out using your preferred contact method. Your conversation stays confidential.'],fail:"We couldn't send your inquiry right now.",sub:d=>'Agent inquiry: '+full(d),cta:'Start a Confidential Conversation',f:[F,L,E,P,S('licensed','Currently licensed?',['Yes','No','In process'],{ok:one,out:'Currently licensed'}),T('experience','Years of real estate experience',{ph:'e.g. 3, or new to real estate',max:100,ok:req('Please enter your experience'),out:'Years of experience'}),T('brokerage','Current brokerage',{opt:1,max:100,out:'Current brokerage'}),C,M('Message',req('Please add a short message'),5)]},
property:{done:['Thank you — your request was sent.','An Estate Alley agent will be in touch soon.'],fail:"We couldn't send your request right now.",sub:(d,p)=>`${d.request}: ${p}`,cta:'Speak With an Estate Alley Agent',f:[S('request',"I'd like to…",['Private showing','Find a home like this','Home valuation','General question'],{val:'Find a home like this',wide:1,out:'Request'}),T('name','Name',{wide:1,ac:'name',max:100,ok:req('Please enter your name'),out:'Name'}),E,P,M('Message',null,3)]}
};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const field=(k,f)=>{
  const id=`${k}-${f.n}`,a=`id="${id}" name="${f.n}" aria-describedby="${id}-e"`,w=f.wide?' class="w"':'';
  if(f.check)return `<label class="w ck"><input type="checkbox" id="${id}" name="${f.n}" value="yes"><span>Optional: I agree to receive text messages from Estate Alley Group about my inquiry. Message and data rates may apply. Reply STOP to opt out. Consent is not required to work with us.</span></label>`;
  const c=f.opts?`<select ${a}>${f.val?'':'<option value="">Select…</option>'}${f.opts.map(o=>`<option${o===f.val?' selected':''}>${o}</option>`).join('')}</select>`
    :f.area?`<textarea ${a} rows="${f.area}" maxlength="${f.max}"></textarea>`
    :`<input ${a} type="${f.type||'text'}" maxlength="${f.max}"${f.ac?` autocomplete="${f.ac}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''}>`;
  return `<div${w}><label for="${id}">${f.label}${f.opt?' <small>(optional)</small>':''}</label>${c}<p class="er" id="${id}-e"></p></div>`;
};
// names for AI browsing agents; without "autosubmit" the visitor still has to press the button
const TOOL={contact:["send_message","Send Estate Alley Group a general message."],valuation:["request_home_valuation","Request a free home valuation from Estate Alley Group."],buyer:["schedule_buyer_consultation","Request a free buyer consultation with Estate Alley Group."],firsttime:["schedule_first_time_buyer_consultation","Request a free first-time homebuyer consultation with Estate Alley Group."],showing:["request_property_showing","Ask Estate Alley Group to arrange a showing of a home for sale."],question:["ask_real_estate_question","Ask Estate Alley Group a real estate question."],join:["ask_about_joining_team","For real estate agents: ask about joining Estate Alley Group."],property:["find_similar_home","Ask Estate Alley Group about homes like this sold property."]};
const mount=(box,k)=>{
  const c=FORMS[k],prop=box.dataset.property;
  box.innerHTML=`<form class="eag" novalidate toolname="${TOOL[k][0]}" tooldescription="${esc(TOOL[k][1])}"><input class="hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">${c.f.map(f=>field(k,f)).join('')}<p class="w er" role="alert" data-fail></p><div class="w"><button class="btn">${c.cta}</button>${c.note?`<p class="fine" style="margin-top:18px">${c.note}</p>`:''}</div></form>`;
  const form=$('form',box),btn=$('.btn',form),fail=$('[data-fail]',form);
  form.onsubmit=async e=>{
    e.preventDefault();if(form._honey.value)return;
    const d={};let bad;
    c.f.forEach(f=>{const el=form.elements[f.n];if(f.check){d[f.n]=el.checked;return}
      const v=d[f.n]=el.value.trim(),m=f.ok?f.ok(v):'';$('#'+el.id+'-e').textContent=m;m?el.setAttribute('aria-invalid','true'):el.removeAttribute('aria-invalid');if(m&&!bad)bad=el});
    if(bad){bad.focus();return}
    const o={_subject:c.sub(d,prop),_template:'table',_captcha:'false',_replyto:d.email};
    if(prop)o.Property=prop;
    if(k==='join')o.Name=full(d);
    c.f.forEach(f=>{if(k==='join'&&(f===F||f===L))return;o[f.out]=f.check?(d[f.n]?'Yes':'No'):d[f.n]||'—'});
    fail.textContent='';btn.disabled=true;btn.textContent='Sending…';
    try{
      const r=await fetch('https://formsubmit.co/ajax/'+MAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(o)});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||String(j.success)!=='true')throw 0;
      box.innerHTML=`<div role="status" tabindex="-1"><h3>${c.done[0]}</h3><p style="margin:12px 0 24px">${c.done[1]}</p><button class="btn line">Send another</button></div>`;
      $('div',box).focus();$('button',box).onclick=()=>mount(box,k);
    }catch{fail.textContent=`${c.fail} Please email ${MAIL} or call ${TEL}.`;btn.disabled=false;btn.textContent=c.cta}
  };
};
$$('[data-form]').forEach(b=>mount(b,b.dataset.form));
const pick=$('#pick');
if(pick){
  const box=$('#form'),go=(k,push)=>{if(!FORMS[k]||k==='join'||k==='property')k='contact';
    $$('a',pick).forEach(a=>a.dataset.k===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    $('#fh').textContent=FORMS[k].h;$('#fp').textContent=FORMS[k].p;mount(box,k);
    if(push)try{history.replaceState(null,'','?form='+k)}catch{}};
  $$('a',pick).forEach(a=>a.onclick=e=>{e.preventDefault();go(a.dataset.k,true)});
  go(new URLSearchParams(location.search).get('form')||'contact');
}
}
