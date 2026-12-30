'use strict';
// Sends only the explicitly entered fields plus game/version/category metadata.
const CrownFeedback=(()=>{
  const VERSION='0.9.3', categories=['Bug','Verbesserung','Sonstiges'];
  function payload(data){
    const category=String(data.category||''),message=String(data.message||'').trim(),email=String(data.email||'').trim();
    if(!categories.includes(category)||!message||message.length>2000||email.length>254)return null;
    return {subject:'Crown Run v'+VERSION+' – '+category,game:'Crown Run',version:VERSION,category,message,...(email?{email}:{}),_gotcha:String(data._gotcha||'')};
  }
  async function send(endpoint,data,fetcher=fetch,signal){
    const response=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),signal});
    if(!response.ok)return {ok:false,status:response.status};
    const reply=await response.json();
    return {ok:reply.ok===true,status:response.status};
  }
  return {payload,send,VERSION};
})();
if(typeof document!=='undefined'){
  const dialog=document.getElementById('feedbackDialog'),form=document.getElementById('feedbackForm'),open=document.getElementById('reportProblem'),close=document.getElementById('feedbackClose'),message=document.getElementById('feedbackMessage'),email=document.getElementById('feedbackEmail'),count=document.getElementById('feedbackCount'),status=document.getElementById('feedbackStatus'),button=document.getElementById('feedbackSend'),type=document.getElementById('feedbackType');
  let sending=false;
  const showStatus=(text,state='')=>{status.textContent=text;status.dataset.state=state};
  const updateCount=()=>{count.textContent=message.value.length+' / 2000'};
  message.addEventListener('input',()=>{message.setCustomValidity('');updateCount();if(!sending)showStatus('')});
  open.addEventListener('click',()=>{if(!dialog.open){dialog.showModal();updateCount();type.focus()}});
  close.addEventListener('click',()=>{if(!sending)dialog.close()});
  dialog.addEventListener('cancel',e=>{if(sending)e.preventDefault()});
  dialog.addEventListener('close',()=>open.focus());
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(sending)return;
    const data=CrownFeedback.payload({category:type.value,message:message.value,email:email.value,_gotcha:form.elements.namedItem('_gotcha').value});
    if(!data){message.setCustomValidity('Bitte beschreibe dein Problem oder deinen Vorschlag.');message.reportValidity();return}
    if(!form.reportValidity())return;
    sending=true;button.disabled=close.disabled=message.disabled=email.disabled=type.disabled=true;
    button.textContent='Wird gesendet …';showStatus('Deine Rückmeldung wird übermittelt.');
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
    try{
      const result=await CrownFeedback.send(form.action,data,fetch,controller.signal);
      if(result.ok){form.reset();updateCount();showStatus('Vielen Dank! Deine Rückmeldung wurde übermittelt.','success')}
      else if(result.status===429)showStatus('Zu viele Meldungen. Bitte versuche es später erneut. Dein Text bleibt erhalten.','error');
      else showStatus('Die Rückmeldung konnte nicht bestätigt werden. Dein Text bleibt erhalten.','error');
    }catch{showStatus('Die Übermittlung konnte nicht bestätigt werden. Prüfe deine Verbindung, bevor du es erneut versuchst. Dein Text bleibt erhalten.','error')}
    finally{clearTimeout(timeout);sending=false;button.disabled=close.disabled=message.disabled=email.disabled=type.disabled=false;button.textContent='Rückmeldung senden'}
  });
}
