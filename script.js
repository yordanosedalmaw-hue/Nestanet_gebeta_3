// =========================================================
// RESTAURANT SETTINGS — update these values before publishing
// WhatsApp must include country code, with no +, spaces or leading 0.
// Example Ethiopia: 251912345678
// =========================================================
const RESTAURANT = {
  whatsappNumber: '2519XXXXXXXX', // REPLACE with your restaurant WhatsApp number
  email: 'hello@thechesterfield.example', // REPLACE with your real restaurant email
  currency: 'GBP'
};

const money = value => new Intl.NumberFormat('en-GB', {style:'currency',currency:RESTAURANT.currency}).format(value);
const cards = [...document.querySelectorAll('.menu-card')];
const searchInput = document.getElementById('foodSearch');
const noResults = document.getElementById('noResults');
let selectedCategory = 'all';
let selectedMeal = 'all';
const cart = new Map();

function filterMenu(){
  const query = searchInput.value.trim().toLowerCase();
  let visible = 0;
  cards.forEach(card => {
    const categoryMatch = selectedCategory === 'all' || card.dataset.category === selectedCategory;
    const mealMatch = selectedMeal === 'all' || card.dataset.meal.split(' ').includes(selectedMeal);
    const searchMatch = `${card.dataset.name} ${card.textContent}`.toLowerCase().includes(query);
    const show = categoryMatch && mealMatch && searchMatch;
    card.hidden = !show;
    if(show) visible++;
  });
  noResults.hidden = visible !== 0;
}
searchInput.addEventListener('input', filterMenu);
document.querySelectorAll('.category-btn').forEach(btn => btn.addEventListener('click', () => {
  document.querySelector('.category-btn.active')?.classList.remove('active');
  btn.classList.add('active'); selectedCategory = btn.dataset.category; filterMenu();
}));
document.querySelectorAll('.meal-btn').forEach(btn => btn.addEventListener('click', () => {
  document.querySelector('.meal-btn.active')?.classList.remove('active');
  btn.classList.add('active'); selectedMeal = btn.dataset.meal; filterMenu();
}));

// Mobile navigation
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open'); menuToggle.setAttribute('aria-expanded','false');
}));

// Dark / light theme
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light');
  const light = document.body.classList.contains('light');
  themeToggle.textContent = light ? '☾' : '☼';
  themeToggle.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
});

// Shopping cart with quantities and calculated total
const drawer = document.getElementById('cartDrawer');
const backdrop = document.getElementById('drawerBackdrop');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
function openCart(){drawer.classList.add('open');backdrop.classList.add('open');drawer.setAttribute('aria-hidden','false');document.body.classList.add('no-scroll');}
function closeCart(){drawer.classList.remove('open');backdrop.classList.remove('open');drawer.setAttribute('aria-hidden','true');document.body.classList.remove('no-scroll');}
document.getElementById('cartOpen').addEventListener('click',openCart);
document.getElementById('cartClose').addEventListener('click',closeCart);
backdrop.addEventListener('click',closeCart);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCart();});
function renderCart(){
  let count=0,total=0;
  cartItems.innerHTML='';
  if(!cart.size){cartItems.innerHTML='<p class="empty-cart">Your order is waiting for something delicious.</p>';}
  cart.forEach((item,name)=>{
    count+=item.qty;total+=item.qty*item.price;
    const row=document.createElement('div');row.className='cart-row';
    row.innerHTML=`<div><h4>${name}</h4><small>${money(item.price)} each · ${money(item.price*item.qty)}</small></div><div class="qty-controls"><button type="button" data-action="minus" data-name="${name}" aria-label="Remove one ${name}">−</button><span>${item.qty}</span><button type="button" data-action="plus" data-name="${name}" aria-label="Add one ${name}">+</button></div>`;
    cartItems.appendChild(row);
  });
  cartCount.textContent=count;cartTotal.textContent=money(total);
}
document.querySelectorAll('.add-btn').forEach(btn=>btn.addEventListener('click',()=>{
  const card=btn.closest('.menu-card');const name=btn.dataset.item;const price=Number(card.dataset.price);
  if(cart.has(name))cart.get(name).qty++;else cart.set(name,{price,qty:1});
  renderCart();btn.classList.add('added');btn.innerHTML='Added to order <span>✓</span>';setTimeout(()=>{btn.classList.remove('added');btn.innerHTML='Add to order <span>＋</span>';},900);
}));
cartItems.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-action]');if(!btn)return;
  const item=cart.get(btn.dataset.name);if(!item)return;
  if(btn.dataset.action==='plus')item.qty++;
  if(btn.dataset.action==='minus')item.qty--;
  if(item.qty<=0)cart.delete(btn.dataset.name);
  renderCart();
});
function makeOrderMessage(){
  const name=document.getElementById('customerName').value.trim();
  const type=document.getElementById('orderType').value;
  const notes=document.getElementById('customerNotes').value.trim();
  const lines=[...cart.entries()].map(([item,data])=>`• ${item} x ${data.qty} — ${money(data.price*data.qty)}`);
  const total=[...cart.values()].reduce((sum,item)=>sum+item.price*item.qty,0);
  return `Hello The Chesterfield! I'd like to place an order.\n\n${lines.join('\n')}\n\nEstimated total: ${money(total)}\nOrder type: ${type}\nCustomer name: ${name||'Not provided'}\n${type==='Delivery'?'Delivery address / ':''}Notes: ${notes||'None'}\n\nPlease confirm availability and the final total. Thank you!`;
}
document.getElementById('checkoutBtn').addEventListener('click',()=>{
  if(!cart.size){alert('Please add at least one dish to your order.');return;}
  if(!/^\d{10,15}$/.test(RESTAURANT.whatsappNumber)||RESTAURANT.whatsappNumber.includes('X')){alert('Please add your real WhatsApp number in script.js first.');return;}
  const url=`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(makeOrderMessage())}`;
  window.open(url,'_blank','noopener');
});
// Keep floating WhatsApp button useful: open order drawer if cart has items; otherwise greet restaurant.
document.getElementById('whatsappLink').addEventListener('click',e=>{
  e.preventDefault();
  if(cart.size){openCart();return;}
  if(!/^\d{10,15}$/.test(RESTAURANT.whatsappNumber)||RESTAURANT.whatsappNumber.includes('X')){alert('Please add your real WhatsApp number in script.js first.');return;}
  window.open(`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent('Hello The Chesterfield, I would like to make an enquiry.')}`,'_blank','noopener');
});

// Gallery slider
const galleryTrack=document.getElementById('galleryTrack');
document.getElementById('galleryPrev').addEventListener('click',()=>galleryTrack.scrollBy({left:-galleryTrack.clientWidth*.75,behavior:'smooth'}));
document.getElementById('galleryNext').addEventListener('click',()=>galleryTrack.scrollBy({left:galleryTrack.clientWidth*.75,behavior:'smooth'}));

// Reservation enquiry: static site opens an email draft, not an automatic booking.
const reservationForm=document.getElementById('reservationForm');
reservationForm.addEventListener('submit',event=>{
  event.preventDefault();const data=new FormData(reservationForm);
  const subject=`Table reservation enquiry — ${data.get('name')}`;
  const body=`Name: ${data.get('name')}\nEmail: ${data.get('email')}\nDate: ${data.get('date')}\nTime: ${data.get('time')}\nGuests: ${data.get('guests')}\nPhone: ${data.get('phone')||'Not provided'}\nNotes: ${data.get('notes')||'None'}`;
  document.getElementById('reservationMessage').textContent='Your email app should open. Please send the email to complete your enquiry.';
  window.location.href=`mailto:${RESTAURANT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// Back-to-top and reading progress
const backTop=document.getElementById('backTop');
window.addEventListener('scroll',()=>{
  const scrollable=document.documentElement.scrollHeight-window.innerHeight;
  document.getElementById('topProgress').style.width=`${scrollable>0?window.scrollY/scrollable*100:0}%`;
  backTop.classList.toggle('show',window.scrollY>450);
});
backTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
document.getElementById('year').textContent=new Date().getFullYear();
renderCart();
