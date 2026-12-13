const toastBox=document.getElementById('toast');let timer;function toast(t){toastBox.textContent=t;toastBox.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toastBox.classList.remove('show'),2400)}
const modal=document.getElementById('modal');function openModal(){modal.classList.add('show');setTimeout(()=>document.getElementById('postText').focus(),50)}function closeModal(){modal.classList.remove('show')}
['openPost','sidePost'].forEach(id=>document.getElementById(id).addEventListener('click',openModal));document.getElementById('close').onclick=closeModal;modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
document.getElementById('publish').onclick=()=>{const v=document.getElementById('postText').value.trim();if(!v)return toast('Please write something first.');const a=document.createElement('article');a.className='post card';const h=document.createElement('div');h.className='author';h.innerHTML='<span class="me">S</span><span><b>Your name</b><small>Just now · ◎ Public</small></span>';const p=document.createElement('p');p.textContent=v;a.append(h,p);document.querySelector('.feedhead').after(a);document.getElementById('postText').value='';closeModal();toast('Post added to this preview!')};
document.querySelectorAll('.like').forEach(b=>b.onclick=()=>{b.classList.toggle('liked');b.textContent=b.classList.contains('liked')?'♥　Liked':'♡　Like';const c=b.closest('.post').querySelector('.count');if(c)c.textContent=Number(c.textContent)+(b.classList.contains('liked')?1:-1)});
document.querySelectorAll('.addfriend').forEach(b=>b.onclick=()=>{b.textContent=b.textContent==='＋'?'✓':'＋';toast(b.textContent==='✓'?'Friend request sent (preview).':'Request cancelled.')});
document.querySelectorAll('.comment').forEach(b=>b.onclick=()=>toast('Comments are planned for the next phase.'));document.querySelectorAll('.share').forEach(b=>b.onclick=()=>toast('Sharing will be added soon.'));
['messages','allMessages','openChat','mobileChat'].forEach(id=>{const e=document.getElementById(id);if(e)e.onclick=()=>toast('Messaging screen is next on our build list.')});
const notices={notify:'You’re all caught up!',storyAdd:'Story creation is coming soon.',seeStories:'More stories will appear as people join.',photo:'Photo and video upload is coming soon.',feeling:'Feeling stickers are coming soon.',live:'Live video is planned for a later phase.',filter:'Feed filters will be added soon.'};Object.entries(notices).forEach(([id,msg])=>{const e=document.getElementById(id);if(e)e.onclick=()=>toast(msg)});
document.querySelectorAll('.chat').forEach(b=>b.onclick=()=>toast('Private chat is coming in the messaging phase.'));document.getElementById('search').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value.trim())toast('Search is coming soon: '+e.target.value.trim())});

/* JUDAAV Phase 2: working feed search, comments and share preview */
document.getElementById('search').addEventListener('input',e=>{
 const q=e.target.value.trim().toLowerCase();
 document.querySelectorAll('main .post').forEach(post=>{
  post.hidden=!!q&&!post.textContent.toLowerCase().includes(q);
 });
});
document.querySelectorAll('.comment').forEach(button=>{
 button.onclick=()=>{
  const post=button.closest('.post');
  let area=post.querySelector('.comment-box');
  if(area){area.remove();return;}
  area=document.createElement('div');area.className='comment-box';
  const input=document.createElement('input');input.placeholder='Write a comment…';input.setAttribute('aria-label','Write a comment');
  const send=document.createElement('button');send.textContent='Send';
  const list=document.createElement('div');list.className='comment-list';
  send.onclick=()=>{
   const value=input.value.trim();if(!value)return toast('Write a comment first.');
   const item=document.createElement('p');item.textContent='You: '+value;list.append(item);input.value='';toast('Comment added in this preview.');
  };
  area.append(input,send,list);post.append(area);input.focus();
 };
});
document.querySelectorAll('.share').forEach(button=>{
 button.onclick=async()=>{
  const text='Check out this post on JUDAAV!';
  try{if(navigator.share){await navigator.share({title:'JUDAAV',text});}else if(navigator.clipboard){await navigator.clipboard.writeText(location.href);toast('Page link copied!');}else{toast('Sharing is not available in this browser.');}}
  catch(e){if(e.name!=='AbortError')toast('Could not open sharing.');}
 };
});


/* JUDAAV Phase 3: demo profile flow (no real authentication yet) */
const accountModal=document.getElementById('accountModal');
const profileModal=document.getElementById('profileModal');
const accountForm=document.getElementById('accountForm');
let profile=JSON.parse(localStorage.getItem('judaav_demo_profile')||'null');
function paintProfile(){
 const name=profile?.name||'S';
 document.querySelectorAll('.me').forEach(el=>el.textContent=(name[0]||'S').toUpperCase());
 const welcome=document.querySelector('.welcome b');
 if(welcome)welcome.textContent=profile?.name?('Welcome, '+profile.name.split(' ')[0]):'Welcome to JUDAAV';
 if(profile){
  document.getElementById('profileInitial').textContent=(profile.name[0]||'S').toUpperCase();
  document.getElementById('profileName').textContent=profile.name;
  document.getElementById('profileEmail').textContent=profile.email;
  document.getElementById('profileBio').textContent=profile.bio||'No bio added yet.';
 }
}
function openAccount(){
 document.getElementById('accountTitle').textContent=profile?'Edit your profile':'Create your JUDAAV profile';
 document.getElementById('accountName').value=profile?.name||'';
 document.getElementById('accountEmail').value=profile?.email||'';
 document.getElementById('accountBio').value=profile?.bio||'';
 accountModal.classList.add('show');
}
document.getElementById('profileBtn').onclick=()=>{
 if(profile){paintProfile();profileModal.classList.add('show');}
 else openAccount();
};
document.getElementById('accountClose').onclick=()=>accountModal.classList.remove('show');
document.getElementById('profileClose').onclick=()=>profileModal.classList.remove('show');
[accountModal,profileModal].forEach(layer=>layer.addEventListener('click',e=>{if(e.target===layer)layer.classList.remove('show')}));
accountForm.onsubmit=e=>{
 e.preventDefault();
 profile={name:document.getElementById('accountName').value.trim(),email:document.getElementById('accountEmail').value.trim(),bio:document.getElementById('accountBio').value.trim()};
 if(!profile.name||!profile.email)return;
 localStorage.setItem('judaav_demo_profile',JSON.stringify(profile));
 accountModal.classList.remove('show');paintProfile();toast('Demo profile saved on this device.');
};
document.getElementById('editProfile').onclick=()=>{profileModal.classList.remove('show');openAccount();};
document.getElementById('signOut').onclick=()=>{
 localStorage.removeItem('judaav_demo_profile');profile=null;profileModal.classList.remove('show');paintProfile();toast('Demo profile signed out.');
};
paintProfile();
