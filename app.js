const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const stores = {canelinha:"Verona Canelinha",governador:"Verona Governador"};
const statusLabels = {pending:"Aguardando aprovação",approved:"Aprovado",scheduled:"Programado para compra",ordered:"Já pedido / Comprado",delivery:"Aguardando entrega",received:"Recebido",rejected:"Recusado",cancelled:"Cancelado"};
const statusClass = {pending:"pending",approved:"approved",scheduled:"scheduled",ordered:"ordered",delivery:"delivery",received:"received",rejected:"rejected",cancelled:"cancelled"};
const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const parseDateTime = value => {
 if(!value) return 0;
 const raw=String(value);
 let m=raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
 if(m) return new Date(+m[1],+m[2]-1,+m[3],+(m[4]||0),+(m[5]||0),+(m[6]||0)).getTime();
 m=raw.match(/(\d{2})\/(\d{2})\/(\d{4})(?:[ ,·]+(\d{2}):(\d{2})(?::(\d{2}))?)?/);
 return m ? new Date(+m[3],+m[2]-1,+m[1],+(m[4]||0),+(m[5]||0),+(m[6]||0)).getTime() : 0;
};
const escapeHTML = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate = d => d ? new Date(d+"T12:00:00").toLocaleDateString("pt-BR") : "Sem data";
const nowText = () => new Date().toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});
const sample = [
 {id:"SOL-0108",store:"canelinha",requester:"João Funcionário",sector:"Oficina",priority:"Urgente",created:"2026-12-29",notes:"Caminhão parado aguardando manutenção.",items:[
  {name:"Filtro de óleo",qty:"2 unidades",status:"scheduled",buyDate:"2026-12-30",supplier:"Auto Peças Central",price:"180,00",eta:"2027-01-02"},
  {name:"Correia do alternador",qty:"1 unidade",status:"pending"}],history:[["Solicitação criada","João Funcionário · 29/12/2026 09:15"],["Pedido enviado para análise","Sistema · 29/12/2026 09:15"]]},
 {id:"SOL-0107",store:"governador",requester:"Carlos Silva",sector:"Operacional",priority:"Alta",created:"2026-12-28",notes:"Material para manutenção preventiva.",items:[
  {name:"Lâmpada LED 12V",qty:"4 unidades",status:"delivery",buyDate:"2026-12-29",supplier:"Elétrica Brasil",price:"96,00",eta:"2027-01-03"}],history:[["Solicitação criada","Carlos Silva · 28/12/2026 14:20"],["Compra realizada","Comprador · 29/12/2026 10:00"]]},
 {id:"SOL-0106",store:"canelinha",requester:"Pedro Souza",sector:"Oficina",priority:"Normal",created:"2026-12-27",notes:"Reposição de material.",items:[
  {name:"Óleo lubrificante 20W40",qty:"10 litros",status:"received",buyDate:"2026-12-28",supplier:"Distribuidora Sul",price:"320,00",eta:"2026-12-30",receivedQty:"10 litros"}],history:[["Solicitação criada","Pedro Souza · 27/12/2026 08:10"],["Compra realizada","Comprador · 28/12/2026 11:30"],["Produto recebido e confirmado","Pedro Souza · 30/12/2026 08:40"]]},
 {id:"SOL-0105",store:"governador",requester:"Mariana Costa",sector:"Administrativo",priority:"Normal",created:"2026-12-26",notes:"",items:[
  {name:"Papel A4",qty:"10 resmas",status:"ordered",buyDate:"2026-12-30",supplier:"Papelaria União",price:"285,00",eta:"2027-01-05"}],history:[["Solicitação criada","Mariana Costa · 26/12/2026 16:05"],["Compra aprovada","Comprador · 27/12/2026 09:00"]]}
];
let requests;
try { const stored=JSON.parse(localStorage.getItem("verona_demo_requests")||"null"); requests=Array.isArray(stored)?stored:sample; }
catch(error) { console.warn("Dados locais de solicitações inválidos; usando dados de demonstração.",error); requests=sample; }
let role = "employee", selectedStore = "canelinha", currentView = "overview", activeRequest = null;
const save = () => { try { localStorage.setItem("verona_demo_requests",JSON.stringify(requests)); return true; } catch(error) { console.error("Falha ao salvar solicitações",error); toast("Não foi possível salvar. Verifique o armazenamento do navegador."); return false; } };
const allItems = () => requests.flatMap(r=>r.items.map((it,i)=>({...it,request:r,itemIndex:i})));
const visibleRequests = () => requests.filter(r => (role==="director" ? true : role==="buyer" ? (selectedStore==="all"||r.store===selectedStore) : r.store===selectedStore));
const countStatuses = (items) => Object.keys(statusLabels).map(k=>({key:k,label:statusLabels[k],count:items.filter(i=>i.status===k).length}));
function addHistory(r,title,by="Comprador"){r.history.unshift([title,`${by} · ${nowText()}`]);}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function currentName(){return role==="buyer"?"Comprador Verona":role==="director"?"Diretoria":selectedStore==="governador"?"Carlos Silva":"João Funcionário"}
function render(){
 const isEmployee=role==="employee", isDirector=role==="director";
 $("#profileName").textContent=currentName();$("#profileRole").textContent=isEmployee?"Funcionário":isDirector?"Diretoria":"Comprador";
 $("#profileAvatar").textContent=isEmployee?"JF":isDirector?"DR":"CV";
 $("#roleSelect").value=role;
 $("#storeSwitchWrap").style.display="block";
 $("#storeSelect").value=selectedStore;
 $("#storeSelect").disabled=false;
 $("#welcomeTitle").textContent=isEmployee?`Olá, ${currentName().split(" ")[0]}!`:isDirector?"Olá, Diretoria!":"Olá, comprador!";
 $("#welcomeText").textContent=isEmployee?"Acompanhe as solicitações da sua loja.":isDirector?"Acompanhe as solicitações das duas lojas.":"Organize as solicitações e atualize o andamento das compras.";
 $("#todayLabel").textContent=new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long"});
 const reqs=visibleRequests();
 const items=reqs.flatMap(r=>r.items.map(it=>({...it,request:r})));
 const stats=isEmployee?[
  ["Meus pedidos",reqs.filter(r=>r.requester===currentName()).length,"☷","blue","Solicitações registradas"],
  ["Aguardando",items.filter(i=>i.status==="pending"||i.status==="approved"||i.status==="scheduled").length,"◷","orange","Aguardando andamento"],
  ["Comprados",items.filter(i=>i.status==="ordered"||i.status==="delivery").length,"▣","purple","Em processo de entrega"],
  ["Recebidos",items.filter(i=>i.status==="received").length,"✓","green","Itens confirmados"]
 ]: [
  ["Solicitações",reqs.length,"☷","blue","Pedidos registrados"],
  ["Aguardando análise",items.filter(i=>i.status==="pending").length,"◷","orange","Itens para avaliar"],
  ["Em andamento",items.filter(i=>["approved","scheduled","ordered","delivery"].includes(i.status)).length,"▣","purple","Compra ou entrega"],
  ["Recebidos",items.filter(i=>i.status==="received").length,"✓","green","Itens confirmados"]
 ];
 $("#statsGrid").innerHTML=stats.map(s=>`<div class="stat-card"><div class="stat-top"><span class="stat-label">${s[0]}</span><span class="stat-icon ${s[3]}">${s[2]}</span></div><div class="stat-value">${s[1]}</div><div class="stat-foot">${s[4]}</div></div>`).join("");
 const recent=[...reqs].sort((a,b)=>b.created.localeCompare(a.created)).slice(0,5);
 $("#recentList").innerHTML=recent.length?recent.map(requestRow).join(""):`<div class="empty-state">Nenhuma solicitação encontrada.</div>`;
 const counts=countStatuses(items);
 $("#statusSummary").innerHTML=counts.filter(x=>x.count).map(x=>`<div class="summary-line"><span>${x.label}</span><strong>${x.count}</strong><div class="bar"><span style="width:${Math.max(8,x.count/Math.max(items.length,1)*100)}%;background:${({pending:"#d99a36",approved:"#3478c8",scheduled:"#8064b5",ordered:"#607cc1",delivery:"#269999",received:"#299b63",rejected:"#d85b5b",cancelled:"#94a3b8"})[x.key]}"></span></div></div>`).join("")||`<div class="empty-state">Sem dados para exibir.</div>`;
 $("#navRequestCount").textContent=reqs.length;
 renderRequests();renderSchedule();renderHistory();
}
function requestRow(r){
 const states=[...new Set(r.items.map(i=>i.status))];
 const top=states.length===1?(states[0]||"pending"):"mixed";
 return `<div class="request-row" data-open="${escapeHTML(r.id)}"><div class="request-symbol">▤</div><div class="request-main"><strong>${escapeHTML(r.id)} · ${r.items.map(i=>escapeHTML(i.name)).join(", ")}</strong><small>${escapeHTML(r.requester)} · ${escapeHTML(stores[r.store]||r.store)} · ${fmtDate(r.created)}</small></div><div class="request-meta"><span class="pill ${top==="mixed"?"pending":(statusClass[top]||"")}">${top==="mixed"?"Situações variadas":escapeHTML(statusLabels[top]||"Sem situação")}</span><span class="muted">${r.items.length} item(ns)</span></div></div>`;
}
function renderRequests(){
 const q=($("#searchInput")?.value||"").trim().toLocaleLowerCase("pt-BR");
 const st=$("#statusFilter")?.value||"", pr=$("#priorityFilter")?.value||"", storeFilter=$("#requestStoreFilter")?.value||"";
 const from=$("#requestDateFrom")?.value||"", to=$("#requestDateTo")?.value||"";
 const reqs=visibleRequests().filter(r=>{
  const hay=[r.id,r.requester,r.sector,r.notes,stores[r.store],...r.items.flatMap(i=>[i.name,i.reference,i.supplier])].join(" ").toLocaleLowerCase("pt-BR");
  const date=String(r.created||"").slice(0,10);
  return (!q||hay.includes(q))&&(!pr||r.priority===pr)&&(!storeFilter||r.store===storeFilter)&&(!from||date>=from)&&(!to||date<=to)&&(!st||r.items.some(i=>i.status===st));
 }).sort((a,b)=>priorityScore(a.priority)-priorityScore(b.priority)||parseDateTime(b.created)-parseDateTime(a.created));
 $("#requestCount").textContent=`${reqs.length} solicitação(ões)`;
 $("#requestSubtitle").textContent=role==="employee"?"Pedidos visíveis da sua loja":"Pedidos das lojas selecionadas";
 const summaryStatus=r=>{const states=[...new Set(r.items.map(i=>i.status))];return states.length===1?(states[0]||"pending"):"mixed"};
 const statusText=key=>key==="mixed"?"Situações variadas":(statusLabels[key]||"Sem situação");
 $("#requestTable").innerHTML=reqs.map(r=>{const state=summaryStatus(r);return `<tr data-open="${escapeHTML(r.id)}"><td class="id-cell"><strong>${escapeHTML(r.id)}</strong><small>${fmtDate(r.created)}</small></td><td>${escapeHTML(r.requester)}<small style="display:block;color:#98a3af;margin-top:3px">${escapeHTML(stores[r.store]||r.store)}</small></td><td>${r.items.length} produto(s)</td><td><span class="pill ${r.priority==="Urgente"?"rejected":r.priority==="Alta"?"pending":"approved"}">${escapeHTML(r.priority)}</span></td><td>${fmtDate(r.created)}</td><td><span class="pill ${state==="mixed"?"pending":(statusClass[state]||"")}">${escapeHTML(statusText(state))}</span></td><td aria-hidden="true">›</td></tr>`}).join("")||`<tr><td colspan="7" class="empty-state">Nenhum pedido encontrado. Ajuste os filtros ou limpe a pesquisa.</td></tr>`;
 $("#mobileRequestList").innerHTML=reqs.map(requestRow).join("")||`<div class="empty-state">Nenhum pedido encontrado. Ajuste os filtros ou limpe a pesquisa.</div>`;
}

function priorityScore(p){return p==="Urgente"?0:p==="Alta"?1:2}
function renderSchedule(){
 const items=visibleRequests().flatMap(r=>r.items.map((it,index)=>({...it,r,index}))).filter(x=>["scheduled","approved"].includes(x.status));
 const byDate={};items.forEach(x=>{const d=x.buyDate||"sem";byDate[d]=(byDate[d]||0)+1});
 const dates=Object.keys(byDate).filter(x=>x!=="sem").sort();
 const cards=dates.slice(0,3).map(d=>`<div class="schedule-card"><div class="day">${new Date(d+"T12:00:00").toLocaleDateString("pt-BR",{weekday:"short"}).toUpperCase()}</div><h3>${fmtDate(d)}</h3><p>Compras programadas</p><div class="count">${byDate[d]}</div></div>`);
 cards.push(`<div class="schedule-card empty"><div class="day">SEM DATA DEFINIDA</div><h3>${byDate.sem||0} item(ns)</h3><p>Aguardando programação</p><div class="count">—</div></div>`);
 $("#scheduleGrid").innerHTML=cards.join("");
 $("#scheduledItems").innerHTML=items.length?items.map(x=>`<div class="request-row" data-open="${escapeHTML(x.r.id)}"><div class="request-symbol">▣</div><div class="request-main"><strong>${escapeHTML(x.name)} · ${escapeHTML(x.qty)}</strong><small>${escapeHTML(x.r.id)} · ${escapeHTML(x.r.requester)} · ${escapeHTML(stores[x.r.store]||x.r.store)}</small></div><div class="request-meta"><span class="pill ${statusClass[x.status]||""}">${x.buyDate?fmtDate(x.buyDate):"Sem data"}</span></div></div>`).join(""):`<div class="empty-state">Nenhum item aguardando programação.</div>`;
}
function renderHistory(){
 const q=($("#historySearch")?.value||"").trim().toLocaleLowerCase("pt-BR"),from=$("#historyDateFrom")?.value||"",to=$("#historyDateTo")?.value||"";
 const events=visibleRequests().flatMap(r=>r.history.map((h,index)=>({r,title:Array.isArray(h)?h[0]:h.title,meta:Array.isArray(h)?h[1]:h.meta,stamp:parseDateTime(Array.isArray(h)?h[1]:h.at),index}))).filter(e=>{const hay=[e.title,e.meta,e.r.id,e.r.requester,stores[e.r.store]].join(" ").toLocaleLowerCase("pt-BR"),day=e.stamp?`${new Date(e.stamp).getFullYear()}-${String(new Date(e.stamp).getMonth()+1).padStart(2,"0")}-${String(new Date(e.stamp).getDate()).padStart(2,"0")}`:"";return (!q||hay.includes(q))&&(!from||(day&&day>=from))&&(!to||(day&&day<=to))}).sort((a,b)=>b.stamp-a.stamp||b.index-a.index);
 $("#historyList").innerHTML=events.map(e=>`<div class="timeline-item"><div class="timeline-dot"></div><div><strong>${escapeHTML(e.title||"Movimentação")} · ${escapeHTML(e.r.id)}</strong><p>${escapeHTML(e.r.requester)} · ${escapeHTML(stores[e.r.store]||e.r.store)}</p><small>${escapeHTML(e.meta||"")}</small></div></div>`).join("")||`<div class="empty-state">Nenhuma movimentação encontrada. Ajuste os filtros ou limpe a pesquisa.</div>`;
}
function openNewRequest(){
 const store=role==="employee"?selectedStore:(selectedStore==="all"?"canelinha":selectedStore);
 $("#requesterInput").value=currentName();$("#requestStore").value=store;
 $("#sectorInput").value="";$("#requestPriority").value="Normal";
 $("#requestContext").textContent=`Solicitação de ${stores[store]} · ${currentName()}`;
 $("#formItems").innerHTML="";addFormItem();$("#requestNotes").value="";$("#modalBackdrop").classList.add("open");
}
const requestUnits = ["UN","CX","PCT","KG","G","LT","ML","MT","M²","M³","PAR","JG","RL","SC"];
function knownProducts(){
 const names=requests.flatMap(r=>r.items.map(i=>String(i.name||"").trim())).filter(Boolean);
 return [...new Map(names.map(name=>[name.toLocaleLowerCase("pt-BR"),name])).values()].sort((a,b)=>a.localeCompare(b,"pt-BR"));
}
function addFormItem(){
 const div=document.createElement("div");div.className="form-item request-form-item";
 const listId="requestProductSuggestions";
 div.innerHTML=`<label>Produto<input class="item-name" required list="${listId}" placeholder="Digite ou escolha um produto"></label><label>Quantidade<input class="item-qty" type="number" min="0.01" step="any" required placeholder="Qtd."></label><label>Unidade<select class="item-unit">${requestUnits.map(u=>`<option value="${u}" ${u==="UN"?"selected":""}>${u}</option>`).join("")}</select></label><button type="button" class="remove-item" title="Remover produto" aria-label="Remover produto">×</button>`;
 if(!$("#requestProductSuggestions")){const dl=document.createElement("datalist");dl.id=listId;document.body.append(dl)}
 $("#requestProductSuggestions").innerHTML=knownProducts().map(name=>`<option value="${escapeHTML(name)}"></option>`).join("");
 $(".remove-item",div).onclick=()=>{if($$(".request-form-item").length>1)div.remove();else toast("A solicitação precisa ter pelo menos um produto.")};
 $("#formItems").append(div);
}

function openDetail(id){
 const r=requests.find(x=>x.id===id);if(!r)return;activeRequest=id;
 $("#detailTitle").textContent=`${r.id} · ${r.items[0]?.name||"Solicitação"}`;
 $("#detailEyebrow").textContent=`${stores[r.store].toUpperCase()} · ${fmtDate(r.created)}`;
 const canManage=role==="buyer"||role==="director";
 const canEmployee=role==="employee";
 const itemsHtml=r.items.map((it,i)=>`<div class="detail-item product-detail-card">
  <strong>${escapeHTML(it.name)}</strong><span class="detail-qty">${escapeHTML(it.qty)}</span>
  <span class="pill ${statusClass[it.status]}">${escapeHTML(statusLabels[it.status]||"Sem situação")}</span>
  <span class="detail-supplier">${it.supplier?escapeHTML(it.supplier+" · R$ "+it.price):"Fornecedor ainda não registrado"}</span>
  <div class="product-item-actions">
   ${canManage&&it.status==="ordered"?`<button class="btn btn-primary btn-small" data-arrived="${i}">Marcar que chegou</button>`:""}
   ${canEmployee&&it.status==="delivery"?`<button class="btn btn-primary btn-small" data-confirm-item="${i}">Confirmar que recebi</button>`:""}
  </div>
 </div>`).join("");
 const hasPending=r.items.some(i=>i.status==="pending");
 const hasOrdered=r.items.some(i=>i.status==="ordered");
 const hasDelivery=r.items.some(i=>i.status==="delivery");
 $("#detailContent").innerHTML=`<div class="detail-meta"><div class="detail-box"><small>Solicitante</small><strong>${escapeHTML(r.requester)}</strong></div><div class="detail-box"><small>Loja / setor</small><strong>${escapeHTML(stores[r.store]||r.store)} · ${escapeHTML(r.sector||"—")}</strong></div><div class="detail-box"><small>Prioridade</small><strong>${escapeHTML(r.priority)}</strong></div></div><div class="detail-items"><div class="detail-item head"><span>Produto</span><span>Qtd.</span><span>Situação</span><span>Fornecedor / valor</span></div>${itemsHtml}</div><div class="detail-actions">${canManage&&hasPending?`<button class="btn btn-primary" id="approveAll">Aprovar pendentes</button>`:""}${canManage?`<button class="btn btn-outline" id="editItems">Editar itens</button><button class="btn btn-outline" id="buyItems">Registrar compra</button>`:""}${canManage&&hasOrdered?`<span class="action-hint">Use “Marcar que chegou” no produto correspondente.</span>`:""}${canEmployee&&hasDelivery?`<span class="action-hint">Confirme o recebimento em cada produto que chegou.</span>`:""}<button class="btn btn-outline" id="closeDetailBtn">Fechar</button></div><div class="detail-note"><b>Observações:</b> ${escapeHTML(r.notes||"Nenhuma observação informada.")}</div><div class="detail-history"><h4>Histórico</h4>${r.history.map(h=>`<p>• <b>${escapeHTML(h[0])}</b> — ${escapeHTML(h[1])}</p>`).join("")}</div>`;
 $("#detailBackdrop").classList.add("open");
 $("#closeDetailBtn").onclick=()=>$("#detailBackdrop").classList.remove("open");
 if(canManage){
  $("#approveAll").onclick=()=>{r.items.filter(i=>i.status==="pending").forEach(i=>i.status="approved");addHistory(r,"Produtos pendentes aprovados");save();render();openDetail(id);toast("Solicitação atualizada.")};
  $("#editItems").onclick=()=>openActionForm("edit",r,id);
  $("#buyItems").onclick=()=>openActionForm("buy",r,id);
 }
 $("#detailContent").onclick=e=>{
  const arrival=e.target.closest("[data-arrived]");
  const confirmation=e.target.closest("[data-confirm-item]");
  if(arrival){const idx=Number(arrival.dataset.arrived),it=r.items[idx];if(!it||it.status!=="ordered")return;it.status="delivery";it.arrivedAt=nowText();addHistory(r,`Comprador registrou a chegada de: ${it.name}`);save();render();openDetail(id);toast("Chegada registrada. O funcionário já pode confirmar o recebimento.");return;}
  if(confirmation){const idx=Number(confirmation.dataset.confirmItem),it=r.items[idx];if(!it||it.status!=="delivery")return;it.status="received";it.receivedAt=nowText();addHistory(r,`Funcionário confirmou o recebimento de: ${it.name}`,r.requester);save();render();openDetail(id);toast("Recebimento confirmado com sucesso.");}
 };
}
function openActionForm(mode,r,id){
 const isEdit=mode==="edit";
 const eligible=r.items.map((it,index)=>({it,index})).filter(x=>isEdit||["approved","scheduled","pending"].includes(x.it.status));
 if(!eligible.length){toast("Não há itens disponíveis para esta ação.");return;}
 const fields=$("#actionFields");
 $("#actionTitle").textContent=isEdit?"Editar produto solicitado":"Registrar compra";
 $("#saveAction").textContent=isEdit?"Salvar alterações":"Registrar compra";
 fields.innerHTML=`<label>Produto<select id="actionItem">${eligible.map(x=>`<option value="${x.index}">${x.index+1}. ${escapeHTML(x.it.name)} · ${escapeHTML(x.it.qty)}</option>`).join("")}</select></label>
 <div class="form-grid" id="actionItemFields"></div>`;
 const renderFields=()=>{
  const idx=Number($("#actionItem").value),it=r.items[idx];
  $("#actionItemFields").innerHTML=isEdit?`
   <label>Nome do produto<input id="actionName" required value="${escapeAttr(it.name)}"></label>
   <label>Quantidade<input id="actionQty" required value="${escapeAttr(it.qty)}"></label>
   <label>Marca / modelo<input id="actionReference" value="${escapeAttr(it.reference||"")}" placeholder="Opcional"></label>`:`
   <label>Fornecedor<input id="actionSupplier" required value="${escapeAttr(it.supplier||"")}" placeholder="Nome do fornecedor"></label>
   <label>Valor da compra (R$)<input id="actionPrice" required inputmode="decimal" value="${escapeAttr(it.price||"")}" placeholder="0,00"></label>
   <label>Data da compra<input id="actionBuyDate" type="date" required value="${it.buyDate||todayISO()}"></label>
   <label>Previsão de chegada<input id="actionEta" type="date" value="${it.eta||""}"></label>`;
 };
 renderFields();$("#actionItem").onchange=renderFields;
 $("#actionForm").onsubmit=e=>{e.preventDefault();const idx=Number($("#actionItem").value),it=r.items[idx];
  if(isEdit){const name=$("#actionName").value.trim(),qty=$("#actionQty").value.trim();if(!name||!qty)return;it.name=name;it.qty=qty;it.reference=$("#actionReference").value.trim();addHistory(r,`Produto alterado: ${it.name}`);}
  else{it.supplier=$("#actionSupplier").value.trim();it.price=$("#actionPrice").value.trim();it.buyDate=$("#actionBuyDate").value;it.eta=$("#actionEta").value;it.status="ordered";addHistory(r,`Compra registrada: ${it.name}`);}
  save();$("#actionBackdrop").classList.remove("open");render();openDetail(id);toast(isEdit?"Item alterado com sucesso.":"Compra registrada com sucesso.");
 };
 $("#actionBackdrop").classList.add("open");
}
function escapeAttr(value){return String(value??"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

function exportCsv(type){
 let rows=[["Solicitação","Loja","Solicitante","Produto","Quantidade","Situação","Fornecedor","Valor","Data da solicitação","Data da compra","Previsão"]];
 visibleRequests().forEach(r=>r.items.forEach(i=>{
  if(type==="purchases"&&!["ordered","delivery","received"].includes(i.status))return;
  if(type==="pending"&&["received","rejected","cancelled"].includes(i.status))return;
  rows.push([r.id,stores[r.store],r.requester,i.name,i.qty,statusLabels[i.status],i.supplier||"",i.price||"",r.created,i.buyDate||"",i.eta||""]);
 }));
 const csv="\ufeff"+rows.map(row=>row.map(v=>{let value=String(v??"");if(/^[=+@\-\t\r]/.test(value))value="'"+value;return `"${value.replace(/"/g,'""')}"`}).join(";")).join("\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));a.download=`relatorio_${type}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast("Relatório exportado.");
}
function setSidebarOpen(open){
 const sidebar=$("#sidebar"),scrim=$("#sidebarScrim"),menu=$("#mobileMenu");
 if(!sidebar)return;
 sidebar.classList.toggle("open",!!open);
 if(scrim){scrim.hidden=!open;scrim.setAttribute("aria-hidden",String(!open));}
 if(menu)menu.setAttribute("aria-expanded",String(!!open));
 document.body.classList.toggle("sidebar-open",!!open);
}
function navigate(view){currentView=view;$$(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${view}`));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));const titles={overview:"Visão geral",requests:"Solicitações",transfers:"Transferências entre lojas",schedule:"Programação",history:"Histórico",reports:"Relatórios"};$("#pageTitle").textContent=titles[view];$("#pageEyebrow").textContent=view==="overview"?"ACOMPANHAMENTO":view.toUpperCase();if(view==="requests")renderRequests();if(view==="transfers"&&window.renderTransfers)window.renderTransfers();if(view==="schedule")renderSchedule();if(view==="history")renderHistory();setSidebarOpen(false)}
function bind(){
 $("#roleSelect").onchange=e=>{role=e.target.value;selectedStore=role==="employee"?"canelinha":"all";render();if(currentView==="transfers"&&window.renderTransfers)window.renderTransfers();setSidebarOpen(false);toast("Visualização alterada.")};
 $("#storeSelect").onchange=e=>{selectedStore=e.target.value;render();if(currentView==="transfers"&&window.renderTransfers)window.renderTransfers();setSidebarOpen(false);toast(`Visualizando ${stores[selectedStore]}.`)};
 $$(".nav-item").forEach(b=>b.onclick=()=>navigate(b.dataset.view));
 $$("[data-goto]").forEach(b=>b.onclick=()=>navigate(b.dataset.goto));
 $("#newRequestBtn").onclick=$("#newRequestBtn2").onclick=openNewRequest;
 $("#closeModal").onclick=$("#cancelModal").onclick=()=>$("#modalBackdrop").classList.remove("open");
 $("#closeDetail").onclick=()=>$("#detailBackdrop").classList.remove("open");
 $("#closeAction").onclick=$("#cancelAction").onclick=()=>$("#actionBackdrop").classList.remove("open");
 $("#addItemBtn").onclick=addFormItem;
 $("#requestForm").onsubmit=e=>{e.preventDefault();const items=$$(".request-form-item").map(el=>{const quantity=Number($(".item-qty",el).value),unit=$(".item-unit",el).value;return {name:$(".item-name",el).value.trim(),qty:`${quantity} ${unit}`,unit,reference:"",status:"pending"}});if(items.some(i=>!i.name||!Number.isFinite(Number(i.qty.split(" ")[0]))||Number(i.qty.split(" ")[0])<=0)){toast("Confira os produtos e as quantidades informadas.");return;}const id="SOL-"+String(Math.max(108,...requests.map(r=>Number(r.id.split("-")[1])||0))+1).padStart(4,"0");const r={id,store:$("#requestStore").value,requester:$("#requesterInput").value,sector:"",priority:"Normal",created:todayISO(),notes:$("#requestNotes").value,items,history:[["Solicitação criada",`${$("#requesterInput").value} · ${nowText()}`]]};requests.unshift(r);if(!save())return;$("#modalBackdrop").classList.remove("open");render();navigate("requests");toast("Solicitação cadastrada com sucesso.")};
 $("#searchInput").oninput=renderRequests;["requestStoreFilter","requestDateFrom","requestDateTo"].forEach(id=>{const el=$("#"+id);if(el)el.addEventListener("change",renderRequests)});["historySearch","historyDateFrom","historyDateTo"].forEach(id=>{const el=$("#"+id);if(el)el.addEventListener(id==="historySearch"?"input":"change",renderHistory)});$("#statusFilter").innerHTML='<option value="">Todas as situações</option>'+Object.entries(statusLabels).map(([k,v])=>`<option value="${k}">${v}</option>`).join("");$("#statusFilter").onchange=renderRequests;$("#priorityFilter").onchange=renderRequests;
 $("#requestTable").onclick=e=>{const tr=e.target.closest("[data-open]");if(tr)openDetail(tr.dataset.open)};
 $("#mobileRequestList").onclick=e=>{const el=e.target.closest("[data-open]");if(el)openDetail(el.dataset.open)};
 $("#recentList").onclick=e=>{const el=e.target.closest("[data-open]");if(el)openDetail(el.dataset.open)};
 $("#scheduledItems").onclick=e=>{const el=e.target.closest("[data-open]");if(el)openDetail(el.dataset.open)};
 $$("[data-export]").forEach(b=>b.onclick=()=>exportCsv(b.dataset.export));
 $("#mobileMenu").onclick=e=>{e.stopPropagation();setSidebarOpen(!$("#sidebar").classList.contains("open"))};
 // Fechar o menu sempre que o toque ocorrer fora do painel lateral.
 document.addEventListener("click",e=>{
   const sidebar=$("#sidebar"),menuButton=$("#mobileMenu");
   if(!sidebar||!sidebar.classList.contains("open"))return;
   if(sidebar.contains(e.target)||(menuButton&&menuButton.contains(e.target)))return;
   sidebar.classList.remove("open");
 });
 // Em telas pequenas, fechar também ao mudar perfil/loja ou pressionar Escape.
 ["roleSelect","storeSelect"].forEach(id=>{
   const control=$("#"+id);
   if(control)control.addEventListener("change",()=>setSidebarOpen(false));
 });
 document.addEventListener("keydown",e=>{if(e.key==="Escape"){["modalBackdrop","detailBackdrop","actionBackdrop"].forEach(id=>$("#"+id)?.classList.remove("open"));setSidebarOpen(false)}});
 ["modalBackdrop","detailBackdrop","actionBackdrop"].forEach(id=>{const back=$("#"+id);if(back)back.addEventListener("click",e=>{if(e.target===back)back.classList.remove("open")})});
 $("#sidebarScrim")?.addEventListener("click",()=>setSidebarOpen(false));
 $("#clearRequestFilters")?.addEventListener("click",()=>{
  ["searchInput","statusFilter","priorityFilter","requestStoreFilter","requestDateFrom","requestDateTo"].forEach(id=>{const el=$("#"+id);if(el)el.value="";});
  renderRequests();
 });
 $("#clearHistoryFilters")?.addEventListener("click",()=>{
  ["historySearch","historyDateFrom","historyDateTo"].forEach(id=>{const el=$("#"+id);if(el)el.value="";});
  renderHistory();
 });
}
bind();render();
