function requestTitle(details){
  return details.theme || [details.occasion,details.flavour].filter(Boolean).join(" · ") || "Custom cake"
}
const day=n=>new Date(Date.now()+19800000+86400000*n).toISOString().slice(0,10)
const paymentFor = status => status === 'Collected' ? 'Paid' : 'Pending'
function fresh(){
 const orders=[1,4,5,6,8,9,10,20,1,3,6,17].map((id,i)=>{
 const p=sample.products[id-1],variant=Object.keys(p.prices)[0],total=p.prices[variant],past=i>4
 return {id:'SB-DEMO-'+(120-i),name:'Demo guest '+(i+1),phone:'Sample '+(i+1),date:day([0,2,5,6].includes(i)?0:past?4-i:i+1),created:day(past?4-i:0),mode:'Pickup',payment:paymentFor(past?'Collected':sample.states[i]),method:'Cash',status:past?'Collected':sample.states[i],total,lines:[{id:p.id,name:p.name,qty:1,variant,shape:p.shapes[0],amount:total}]}
 })
 return {...sample,orders,quotes:[{id:'SB-DESIGN-01',details:{theme:'Pastel garden with sugar flowers',needed:day(6),weight:'2 kg',name:'Sample guest',phone:'Demo only'},status:'Requested',price:0}]}
}
function requireDemo(ok,msg){if(!ok)throw Error(msg)}
async function photo(file,maxSize=650){
 if(!file?.size)return ''
 requireDemo(file.size<4000000,'Select an image under 4 MB')
 const pic=await createImageBitmap(file),canvas=document.createElement('canvas'),ratio=Math.min(1,maxSize/Math.max(pic.width,pic.height))
 canvas.width=pic.width*ratio;canvas.height=pic.height*ratio;canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height)
 return canvas.toDataURL('image/webp',.76)
}
async function api(action='',data={}){
 if(action==='logout'){
 if(confirm('Reset this browser’s demo orders, cart and edits?')){for(const k of ['bakeryDemo','cart'])localStorage.removeItem(k);sessionStorage.removeItem('receipt');sessionStorage.removeItem('pref')}
 return
 }
 const d=data instanceof FormData?Object.fromEntries(data):data
 const db=JSON.parse(localStorage.bakeryDemo||'null')||fresh()
 const {config:c,products,orders,quotes}=db
 if ('pins' in c || 'pickup' in c) {
  for(const key of ['pins','minimum','freeAbove','pickup','cod']) delete c[key]
  delete c.policies.Delivery
  delete c.faq['Is home delivery available?']
  c.faq['Can I collect my cake?']=sample.config.faq['Can I collect my cake?']
  for(const o of orders) if(o.id.startsWith('SB-DEMO-')) o.mode='Pickup'
  localStorage.bakeryDemo=JSON.stringify(db)
 }
 if(c.faq['Can I collect my cake?']?.includes('date and time')) c.faq['Can I collect my cake?']=sample.config.faq['Can I collect my cake?']
 const states=sample.states
 if(JSON.stringify(db.states)!==JSON.stringify(states)){
  const legacy={'Awaiting Confirmation':'Order Placed','Baking in Progress':'Confirmed','Decorating':'Confirmed','Out for Delivery':'Ready for Pickup','Delivered or Collected':'Collected','Delivered':'Collected'}
  for(const order of orders) order.status=legacy[order.status]||order.status
  db.states=states
  localStorage.bakeryDemo=JSON.stringify(db)
 }
 const commit=()=>localStorage.bakeryDemo=JSON.stringify(db)
 if(!localStorage.bakeryDemo || orders.some(o=>o.payment!==paymentFor(o.status))){
  for(const o of orders)o.payment=paymentFor(o.status)
  commit()
 }
 const available=(date,h)=>{
  if(!date || c.holidays.includes(date) || date<day(0))return false
  if(date===day(0)&&new Date(Date.now()+19800000).toISOString().slice(11,16)>=c.cutoff)return false
  // Use the bakery's closing deadline and daily capacity without booking a time.
  const deadline=Date.parse(date+'T'+c.slots.slice().sort().at(-1)+':00+05:30')
  return deadline>=Date.now()+h*36e5 && orders.filter(o=>o.date===date&&o.status!=='Cancelled').length<c.capacity*c.slots.length
 }
 function convertQuote(q,date){
  const existing=orders.find(o=>o.id===q.id)
  if(existing){q.status='Converted';return existing}
  requireDemo(available(date,0),'Pickup date unavailable. Contact the bakery to reschedule.')
  const x=q.details
  const order={id:q.id,token:q.token,customerMobile:q.customerMobile,name:x.name,phone:x.phone,
   date,status:'Confirmed',created:day(0),mode:'Pickup',method:'Cash',payment:'Pending',total:q.price,
   instructions:x.instructions||'',proposal:q.proposal,
   lines:[{id:'Custom',name:requestTitle(x),qty:1,amount:q.price,shape:x.shape,message:x.message,
    variant:[x.weight,x.egg,x.colour].filter(Boolean).join(' · ')}]}
  orders.unshift(order)
  q.status='Converted'
  return order
 }
 for(const q of quotes.filter(q=>q.status==='Accepted')){
  const date=(q.date||q.details.needed).slice(0,10)
  if(available(date,0)){convertQuote(q,date);commit()}
 }
 if(!action){
 const popular={}
 for(const o of orders.filter(x=>x.status==='Collected'))for(const l of o.lines)popular[l.id]=(popular[l.id]||0)+l.qty
 return {...db,products:products.filter(p=>!p.archived),admin:'Owner',online:false,popular,reviews:orders.filter(o=>o.published&&o.review).map(o=>o.review)}
 }
 if(action==='dashboard')return db
 if(action==='upload')return {url:await photo(d.image)}
 const ref='SB-'+crypto.randomUUID().slice(0,8).toUpperCase(),token=crypto.randomUUID().slice(0,12)
 if(action==='order'||action==='calculate'){
 let lead=0,subtotal=0
 const lines=d.cart.map(x=>{
 const p=products.find(p=>p.id===x.id)
 requireDemo(p?.available&&!p.archived&&p.prices[x.variant],'Check cake availability')
 lead=Math.max(lead,p.lead);const amount=p.prices[x.variant]*x.qty;subtotal+=amount
 const {slot,...line}=x
 return {...line,name:p.name,amount}
 })
 let discount=0,coupon=d.coupon?.trim().toUpperCase()
 if(coupon){
 const a=c.coupons[coupon]
 requireDemo(a?.enabled&&subtotal>=(a.min||0)&&(!a.expiry||a.expiry>=day(0))&&orders.filter(o=>o.coupon===coupon&&o.status!=='Cancelled').length<(a.limit??Infinity),'Coupon unavailable')
 const base=lines.filter(l=>!a.product||l.id===a.product).reduce((s,l)=>s+l.amount,0)
 discount=Math.min(base,a.max??base,a.fixed??Math.round(base*a.percent/100))
 }
 const tax=Math.round((subtotal-discount)*c.tax/100),total=subtotal-discount+tax
 const result={subtotal,discount,tax,total,lines,coupon}
 if(action==='calculate')return {...result,available:available(d.date,lead)}
 requireDemo(available(d.date,lead),'Choose another pickup date')
 const {cart,slot,mode,address,landmark,pin,fee,...fields}=d
 orders.unshift({...fields,...result,customerMobile:sessionStorage.demoMobile || d.phone,mode:'Pickup',id:ref,token,created:day(0),status:states[0],payment:'Pending'})
 commit();return {ref,token}
 }
 if(action==='quote'){
 const {image,...details}=d
 quotes.unshift({details,customerMobile:sessionStorage.demoMobile || details.phone,image:await photo(image),id:ref,token,status:'Requested',price:0})
 commit();return {ref,token}
 }
 if(action==='save'){
 const v=d.value
 if(d.kind==='availability'){
   const cake=products.find(item=>item.id===d.id)
   requireDemo(cake && typeof v.available==='boolean','Refresh the product list and try again.')
   cake.available=v.available
 }
 if(d.kind==='config')db.config=v
 if(d.kind==='product'){
 requireDemo(v.images.length&&v.shapes.length&&Object.values(v.prices).length&&Object.values(v.prices).every(n=>n>0),'Check variants and photos')
 let p=products.find(p=>p.id===d.id);if(p)Object.assign(p,v);else products.push(v)
 }
 if(d.kind==='order'){
 requireDemo(!('status' in v)||states.includes(v.status),'Choose a valid order status')
 const order=orders.find(x=>x.id===d.id)
 requireDemo(order,'Order not found')
 Object.assign(order,v)
 order.payment=paymentFor(order.status)
 commit()
 return {status:order.status,payment:order.payment}
 }
 if(d.kind==='quote'){
 let q=quotes.find(x=>x.id===d.id)
 requireDemo(q && q.status===d.expected,'Request changed. Refresh and review it again.')
 requireDemo(q.status!=='Converted'&&v.price>0,'Check quote status and amount')
 if(q.status==='Accepted'){
 convertQuote(q,v.date)
 }else Object.assign(q,v,{status:'Quoted'})
 }
 commit();return {}
 }
 const item=[...orders,...quotes].find(o=>o.id===d.ref&&o.token&&o.token===d.token)
 requireDemo(item,'Use a reference and key from this browser')
 if(action==='accept'&&item.status==='Quoted'){
 if(d.price!==undefined)requireDemo(d.price===item.price&&d.proposal===item.proposal,'Quotation changed. Review it again.')
 const order=convertQuote(item,(item.date||item.details.needed).slice(0,10))
 commit();return order
 }
 if(action==='review'&&item.status==='Collected')item.review=d.review
 commit();return item
}
