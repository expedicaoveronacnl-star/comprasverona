(()=>{
const $=s=>document.querySelector(s), stores={canelinha:'Verona Canelinha',governador:'Verona Governador'};
const labels={requested:'Solicitada',analysis:'Em análise',partial:'Parcialmente disponível',pending:'Pendente de disponibilidade',ready:'Aguardando separação',partial_sent:'Parcialmente enviada',sent:'Enviada',partial_received:'Recebida parcialmente',received:'Recebida',cancelled:'Cancelada'};
const demoTransfers=[
 {id:'TRF-000001',from:'canelinha',to:'governador',requester:'Funcionário CNL',reason:'Reposição para manutenção',notes:'Exemplo de solicitação com vários produtos.',created:'30/12/2026 08:30',items:[
  {name:'Filtro de óleo',qty:4,unit:'un.',approved:2,pending:2,sent:0,received:0,cancelled:0},
  {name:'Óleo lubrificante',qty:20,unit:'litros',approved:20,pending:0,sent:10,received:0,cancelled:0},
  {name:'Lâmpada 12V',qty:6,unit:'un.',approved:0,pending:6,sent:0,received:0,cancelled:0}],history:[{msg:'Transferência de demonstração criada com três produtos.',at:'30/12/2026 08:30',by:'Funcionário CNL'},{msg:'Óleo lubrificante: 20 litros disponibilizados.',at:'30/12/2026 09:00',by:'Funcionário GCR'},{msg:'Óleo lubrificante: 10 litros enviados.',at:'30/12/2026 09:30',by:'Funcionário GCR'}]},
 {id:'TRF-000002',from:'governador',to:'canelinha',requester:'Funcionário GCR',reason:'Necessidade operacional',notes:'Exemplo no sentido inverso.',created:'30/12/2026 10:15',items:[
  {name:'Mangueira hidráulica',qty:3,unit:'un.',approved:3,pending:0,sent:3,received:3,cancelled:0},
  {name:'Conexão hidráulica',qty:8,unit:'un.',approved:4,pending:4,sent:0,received:0,cancelled:0}],history:[{msg:'Transferência de demonstração criada com dois produtos.',at:'30/12/2026 10:15',by:'Funcionário GCR'},{msg:'Mangueira hidráulica: 3 unidades recebidas.',at:'30/12/2026 11:20',by:'Funcionário GCR'}]}
];
let data;
try { data=JSON.parse(localStorage.getItem('verona_demo_transfers')||'null'); }
catch(error) { console.warn('Dados antigos de transferências inválidos; carregando demonstração.',error); data=null; }
if(!Array.isArray(data)){data=demoTransfers.map(t=>({...t,items:t.items.map(i=>({...i})),history:t.history.map(h=>({...h}))}));}
data=data.map(t=>({...t,items:Array.isArray(t.items)?t.items:(Array.isArray(t.products)?t.products:[]),history:Array.isArray(t.history)?t.history:[]}))
 .map(t=>({...t,items:t.items.map(i=>({name:i.name||i.product||'Produto',qty:Math.max(0,Number(i.qty??i.quantity??0)||0),unit:i.unit||'un.',approved:Math.max(0,Number(i.approved)||0),pending:Math.max(0,Number(i.pending??i.qty??i.quantity??0)||0),sent:Math.max(0,Number(i.sent)||0),received:Math.max(0,Number(i.received)||0),cancelled:Math.max(0,Number(i.cancelled)||0)}))}));

const save=()=>localStorage.setItem('verona_demo_transfers',JSON.stringify(data));save();
const stamp=()=>new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const role=()=>$('#roleSelect').value, store=()=>$('#storeSelect').value;
const actor=()=>role()==='buyer'?'Comprador Verona':role()==='director'?'Diretoria':store()==='canelinha'?'João Funcionário (CNL)':'Carlos Silva (GCR)';
const visible=()=>data.filter(t=>role()==='director'||role()==='buyer'? (store()==='all'||store()===t.from||store()===t.to) : (t.from===store()||t.to===store()));
function history(t,msg){t.history.unshift({msg,at:stamp(),by:actor()})}
function status(it){if(it.received>=it.sent&&it.sent>=it.approved&&it.approved>0)return 'received';if(it.received>0)return 'partial_received';if(it.sent>=it.approved&&it.approved>0)return 'sent';if(it.sent>0)return 'partial_sent';if(it.pending>0&&it.approved===0)return 'pending';if(it.approved>0&&it.sent===0)return it.approved<it.qty?'partial':'ready';return 'requested'}
function render(){const list=visible().filter(t=>{const q=($('#transferSearch').value||'').toLowerCase(),f=$('#transferStatusFilter').value,d=$('#transferDirectionFilter').value;return (!q||`${t.id} ${t.requester} ${t.items.map(i=>i.name).join(' ')}`.toLowerCase().includes(q))&&(!f||t.items.some(i=>status(i)===f))&&(!d||t.from===d)}).sort((a,b)=>b.created.localeCompare(a.created));
 $('#navTransferCount').textContent=visible().length;
 const all=visible().flatMap(t=>t.items);$('#transferSummary').innerHTML=[['Transferências',visible().length],['Pendentes',all.filter(i=>i.pending>0).length],['Aguardando envio',all.filter(i=>['ready','partial'].includes(status(i))).length],['Aguardando recebimento',all.filter(i=>['sent','partial_sent'].includes(status(i))).length]].map(x=>`<div class="stat-card"><div class="stat-label">${x[0]}</div><div class="stat-value">${x[1]}</div></div>`).join('');
 const selectedStatus=$('#transferStatusFilter').value;$('#transferStatusFilter').innerHTML='<option value="">Todas as situações</option>'+Object.entries(labels).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');$('#transferStatusFilter').value=selectedStatus;
 $('#transferList').innerHTML=list.map(t=>`<article class="panel transfer-card"><div class="transfer-card-head"><div><strong>${t.id}</strong><small>${escape(t.requester)} · Solicitante: ${escape(stores[t.from])} · Fornecedora: ${escape(stores[t.to])} · ${t.created}</small></div><div class="transfer-card-tools"><span class="pill ${t.items.every(i=>status(i)==='received'||status(i)==='cancelled')?'received':'pending'}">${t.items.every(i=>status(i)==='received'||status(i)==='cancelled')?(t.items.every(i=>status(i)==='cancelled')?'Cancelada':'Concluída'):'Em andamento'}</span>${(role()==='director'||role()==='buyer'||(role()==='employee'&&store()===t.from))?`<button type="button" class="btn btn-outline btn-small" data-edit="${t.id}" ${t.items.some(i=>i.approved||i.sent||i.received)?'disabled title="Não é possível editar após liberação ou movimentação"':''}>Editar</button><button type="button" class="btn btn-outline btn-small danger" data-cancel-transfer="${t.id}" ${t.items.some(i=>i.sent||i.received)||t.items.every(i=>i.cancelled>=i.qty)?'disabled title="Só é possível cancelar integralmente antes de qualquer envio"':''}>Cancelar pedido</button><button type="button" class="btn btn-outline btn-small danger" data-delete="${t.id}" ${t.items.some(i=>i.approved||i.sent||i.received)?'disabled title="Não é possível excluir após movimentação"':''}>Excluir</button>`:''}</div></div><div class="transfer-items">${t.items.map((it,n)=>{const st=status(it),canSupply=role()==='director'||role()==='buyer'||(role()==='employee'&&store()===t.to),canReceive=role()==='director'||role()==='buyer'||(role()==='employee'&&store()===t.from);return `<div class="transfer-item"><div class="transfer-item-title"><strong>${escape(it.name)}</strong><span>${escape(it.qty)} ${escape(it.unit||'un.')}</span></div><div class="transfer-progress"><span class="pill ${st==='received'?'received':st==='pending'?'pending':st==='requested'?'ordered':'approved'}">${labels[st]}</span><small>Disponível: ${it.approved} · Pendente: ${it.pending} · Enviado: ${it.sent} · Recebido: ${it.received}</small></div><div class="transfer-actions">${canSupply&&it.pending>0?`<button type="button" class="btn btn-outline btn-small" data-availability="${t.id}:${n}">Informar disponibilidade</button>`:''}${canSupply&&it.approved>it.sent?`<button type="button" class="btn btn-primary btn-small" data-send="${t.id}:${n}">Registrar envio</button>`:''}${canReceive&&it.sent>it.received?`<button type="button" class="btn btn-primary btn-small" data-receive="${t.id}:${n}">Confirmar recebimento</button>`:''}${canReceive&&it.pending>0&&it.approved===0?`<button type="button" class="btn btn-outline btn-small" data-cancel="${t.id}:${n}">Cancelar pendência</button>`:''}</div></div>`}).join('')}</div><div class="transfer-foot"><span>${escape(t.reason||'Sem motivo informado')}</span><button type="button" class="link-btn" data-history="${t.id}">Ver histórico</button></div></article>`).join('')||'<div class="empty-state">Nenhuma transferência encontrada.</div>';
}
function bindTransferCardActions(){
 const list=$('#transferList');
 if(!list || list.dataset.actionsBound==='true') return;
 list.dataset.actionsBound='true';
 list.addEventListener('click',event=>{
  const button=event.target.closest('button[data-availability],button[data-send],button[data-receive],button[data-cancel],button[data-edit],button[data-cancel-transfer],button[data-delete],button[data-history]');
  if(!button || !list.contains(button)) return;
  event.preventDefault();
  try {
   if(button.dataset.availability) return act('availability',button.dataset.availability);
   if(button.dataset.send) return act('send',button.dataset.send);
   if(button.dataset.receive) return act('receive',button.dataset.receive);
   if(button.dataset.cancel) return act('cancel',button.dataset.cancel);
   if(button.dataset.edit){
    const transfer=data.find(item=>item.id===button.dataset.edit);
    if(!transfer) return toast('Solicitação não encontrada.');
    if(transfer.items.some(item=>item.approved>0||item.sent>0||item.received>0)) return toast('Esta solicitação já possui movimentação e não pode ser editada.');
    return openForm(transfer);
   }
   if(button.dataset.cancelTransfer){
    const transfer=data.find(item=>item.id===button.dataset.cancelTransfer);
    if(!transfer) return toast('Solicitação não encontrada.');
    if(transfer.items.some(item=>item.sent>0||item.received>0)) return toast('Não é possível cancelar o pedido depois de iniciar o envio.');
    return dialog({title:'Cancelar solicitação',danger:true,confirmText:'Cancelar pedido',body:`<p>Deseja cancelar a solicitação <strong>${escape(transfer.id)}</strong>?</p><p class="transfer-dialog-hint">Os itens ainda não enviados serão encerrados e o histórico será preservado.</p>`,onConfirm:()=>{transfer.items.forEach(item=>{const remaining=Math.max(0,item.qty-item.sent-item.cancelled-item.received);item.cancelled+=remaining;item.pending=0;});history(transfer,'Solicitação cancelada integralmente antes do envio.');save();render();toast('Solicitação cancelada.');}});
   }
   if(button.dataset.delete){
    const transfer=data.find(item=>item.id===button.dataset.delete);
    if(!transfer) return toast('Solicitação não encontrada.');
    if(transfer.items.some(item=>item.approved>0||item.sent>0||item.received>0)) return toast('Não é possível excluir uma solicitação que já teve movimentação.');
    return dialog({title:'Excluir solicitação',danger:true,confirmText:'Excluir definitivamente',body:`<p>Tem certeza de que deseja excluir <strong>${escape(transfer.id)}</strong>?</p><p class="transfer-dialog-hint">Esta ação não poderá ser desfeita.</p>`,onConfirm:()=>{data=data.filter(item=>item.id!==transfer.id);save();render();toast('Solicitação excluída.');}});
   }
   if(button.dataset.history){
    const transfer=data.find(item=>item.id===button.dataset.history);
    if(!transfer) return toast('Solicitação não encontrada.');
    const entries=transfer.history.map(item=>`<div class="transfer-history-entry"><strong>${escape(item.msg)}</strong><small>${escape(item.at)} · ${escape(item.by)}</small></div>`).join('')||'<p>Nenhum registro no histórico.</p>';
    return dialog({title:`Histórico ${escape(transfer.id)}`,body:`<div class="transfer-history-list">${entries}</div>`,showCancel:false,confirmText:'Fechar'});
   }
  } catch(error) {
   console.error('Erro ao executar ação de transferência:',error);
   toast('Não foi possível concluir a ação. Confira os dados e tente novamente.');
  }
 });
}
bindTransferCardActions();
function addItem(){const d=document.createElement('div');d.className='form-item transfer-form-item';d.innerHTML='<label>Produto<input class="transfer-name" required placeholder="Nome do produto"></label><label>Quantidade<input class="transfer-qty" type="number" min="1" step="any" required placeholder="Qtd."></label><label>Unidade<input class="transfer-unit" value="un."></label><button type="button" class="remove-item">×</button>';d.querySelector('button').onclick=()=>{if($('#transferFormItems').children.length>1)d.remove()};$('#transferFormItems').append(d)}
let editingId=null;
function openForm(t=null){editingId=t?.id||null;const origin=t?.from||(role()==='employee'?store():(store()==='all'?'canelinha':store()));$('#transferRequester').value=t?.requester||actor();$('#transferOrigin').value=origin;$('#transferOrigin').disabled=role()==='employee';$('#transferDestination').value=origin==='canelinha'?'governador':'canelinha';$('#transferFormItems').innerHTML='';addItem();$('#transferReason').value=t?.reason||'';$('#transferNotes').value=t?.notes||'';if(t){$('#transferFormItems').innerHTML='';(Array.isArray(t.items)?t.items:[]).forEach(it=>{addItem();const el=$('#transferFormItems').lastElementChild;el.querySelector('.transfer-name').value=it.name;el.querySelector('.transfer-qty').value=it.qty;el.querySelector('.transfer-unit').value=it.unit||'un.';});}$('#transferFormPanel').hidden=false;$('#transferFormPanel').querySelector('h3').textContent=t?'Editar solicitação de transferência':'Nova solicitação de transferência';$('#transferFormPanel').querySelector('button[type=submit]').textContent=t?'Salvar alterações':'Enviar solicitação';$('#transferFormPanel').scrollIntoView({behavior:'smooth',block:'start'})}

function closeTransferDialog(){const back=$('#transferDialogBackdrop');back.hidden=true;$('#transferDialogBody').innerHTML='';$('#transferDialogActions').innerHTML=''}
function dialog({title,body,confirmText='Confirmar',danger=false,onConfirm=null,showCancel=true}){
 const back=$('#transferDialogBackdrop');$('#transferDialogTitle').textContent=title;$('#transferDialogBody').innerHTML=body;
 const actions=$('#transferDialogActions');actions.innerHTML='';
 if(showCancel){const cancel=document.createElement('button');cancel.type='button';cancel.className='btn btn-outline';cancel.textContent='Voltar';cancel.onclick=closeTransferDialog;actions.append(cancel)}
 const ok=document.createElement('button');ok.type='button';ok.className='btn '+(danger?'btn-danger':'btn-primary');ok.textContent=confirmText;ok.onclick=()=>{if(onConfirm&&onConfirm()===false)return;closeTransferDialog()};actions.append(ok);
 back.hidden=false;ok.focus();
}
function quantityDialog(type,t,it){
 const map={availability:{title:'Informar disponibilidade',label:'Quantidade que a loja consegue disponibilizar',max:it.pending,initial:it.pending,button:'Salvar disponibilidade'},send:{title:'Registrar envio',label:'Quantidade efetivamente enviada',max:it.approved-it.sent,initial:it.approved-it.sent,button:'Registrar envio'},receive:{title:'Confirmar recebimento',label:'Quantidade efetivamente recebida',max:it.sent-it.received,initial:it.sent-it.received,button:'Confirmar recebimento'}};
 const cfg=map[type];if(!cfg){toast('Ação de quantidade inválida.');return;}dialog({title:cfg.title,body:`<p class="transfer-dialog-copy">${escape(it.name)} · Limite disponível: <strong>${cfg.max} ${escape(it.unit||'un.')}</strong></p><label class="transfer-dialog-field">${cfg.label}<input id="transferDialogQty" type="number" min="${type==='availability'||type==='receive'?0:0.01}" max="${cfg.max}" step="any" value="${cfg.initial}" inputmode="decimal"></label><p class="transfer-dialog-hint">Confira a quantidade antes de confirmar.</p>`,confirmText:cfg.button,onConfirm:()=>{const input=$('#transferDialogQty');const value=Number(input.value);if(!Number.isFinite(value)||value<0||value>cfg.max||((type==='send'||type==='receive')&&value<=0)){toast(`Informe uma quantidade válida, até ${cfg.max}.`);return false}if(type==='availability'){it.approved+=value;it.pending-=value;history(t,`${it.name}: disponibilidade atualizada em ${value} unidade(s).`)}if(type==='send'){it.sent+=value;history(t,`${it.name}: ${value} unidade(s) registradas como enviadas.`)}if(type==='receive'){it.received+=value;history(t,`${it.name}: ${value} unidade(s) confirmadas no recebimento.`)}save();render();toast('Informação registrada.') }});
}
function act(type,key){const [id,n]=key.split(':');const t=data.find(x=>x.id===id),it=t?.items[Number(n)];if(!it)return;
 if(type==='availability'||type==='send'||type==='receive')return quantityDialog(type,t,it);
 if(type==='cancel')dialog({title:'Cancelar quantidade pendente',danger:true,confirmText:'Cancelar quantidade',body:`<p>Deseja cancelar as <strong>${it.pending} ${escape(it.unit||'un.')}</strong> ainda pendentes de <strong>${escape(it.name)}</strong>?</p><p class="transfer-dialog-hint">As quantidades já enviadas ou recebidas serão preservadas.</p>`,onConfirm:()=>{it.cancelled=(it.cancelled||0)+it.pending;it.pending=0;history(t,`${it.name}: quantidade pendente cancelada pela loja solicitante.`);save();render();toast('Quantidade pendente cancelada.')}});
}
window.renderTransfers=render;
$('#newTransferBtn').onclick=openForm;$('#closeTransferForm').onclick=$('#cancelTransferForm').onclick=()=>$('#transferFormPanel').hidden=true;$('#addTransferItem').onclick=addItem;
$('#transferOrigin').onchange=()=>$('#transferDestination').value=$('#transferOrigin').value==='canelinha'?'governador':'canelinha';
$('#transferForm').onsubmit=e=>{e.preventDefault();const from=$('#transferOrigin').value,to=$('#transferDestination').value,items=[...document.querySelectorAll('.transfer-form-item')].map(el=>({name:el.querySelector('.transfer-name').value.trim(),qty:Number(el.querySelector('.transfer-qty').value),unit:el.querySelector('.transfer-unit').value.trim()||'un.',approved:0,pending:Number(el.querySelector('.transfer-qty').value),sent:0,received:0,cancelled:0}));if(from===to||items.some(i=>!i.name||i.qty<=0))return;if(editingId){const t=data.find(x=>x.id===editingId);if(!t||t.items.some(i=>i.approved||i.sent||i.received))return;t.from=from;t.to=to;t.requester=$('#transferRequester').value.trim();t.reason=$('#transferReason').value.trim();t.notes=$('#transferNotes').value.trim();t.items=items;history(t,'Solicitação editada.');toast('Solicitação atualizada.');}else{const seq=Math.max(0,...data.map(t=>Number(t.id.split('-')[1])||0))+1,t={id:`TRF-${String(seq).padStart(6,'0')}`,from,to,requester:$('#transferRequester').value.trim(),reason:$('#transferReason').value.trim(),notes:$('#transferNotes').value.trim(),created:stamp(),items,history:[]};history(t,'Transferência solicitada.');data.unshift(t);toast('Transferência criada.');}editingId=null;save();$('#transferFormPanel').hidden=true;render();};
$('#closeTransferDialog').onclick=closeTransferDialog;$('#transferDialogBackdrop').onclick=e=>{if(e.target.id==='transferDialogBackdrop')closeTransferDialog()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#transferDialogBackdrop').hidden)closeTransferDialog()});
$('#transferSearch').oninput=render;$('#transferStatusFilter').onchange=render;$('#transferDirectionFilter').onchange=render;
})();
