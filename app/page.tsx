'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';

type Sale={id:number,date:string,client:string,product:string,qty:number,total:number,paid:number};
type Expense={id:number,date:string,supplier:string,category:string,description:string,value:number};
type Product={id:number,name:string,type:'Produzido'|'Pronto',price:number,cost:number,ingredients:string};
type Person={id:number,name:string,phone:string,email:string,detail:string};
type Modal='sale'|'expense'|'product'|'client'|'supplier'|null;

const initialSales:Sale[]=[
  {id:1,date:'19/08/2026',client:'Guilherme',product:'Bala de Ninho',qty:3,total:15,paid:10},
  {id:2,date:'19/08/2026',client:'Priscila',product:'Mousse',qty:2,total:17,paid:0},
];
const initialExpenses:Expense[]=[{id:1,date:'19/08/2026',supplier:'Mercado Central',category:'Ingredientes',description:'Leite em pó e chocolate',value:8}];
const initialProducts:Product[]=[
  {id:1,name:'Bala de Ninho',type:'Produzido',price:5,cost:2.1,ingredients:'Leite em pó, leite condensado, açúcar e embalagem'},
  {id:2,name:'Mousse',type:'Produzido',price:8,cost:3.2,ingredients:'Creme de leite, leite condensado e fruta'},
  {id:3,name:'Rosca de Chocolate',type:'Produzido',price:10,cost:4.3,ingredients:'Massa, chocolate e granulado'},
];
const initialClients:Person[]=[
  {id:1,name:'Guilherme',phone:'(17) 99999-1234',email:'guilherme@email.com',detail:'Cliente ativo'},
  {id:2,name:'Priscila',phone:'(17) 98888-5678',email:'priscila@email.com',detail:'Cliente ativo'},
];
const initialSuppliers:Person[]=[
  {id:1,name:'Mercado Central',phone:'(17) 97777-4455',email:'compras@mercado.com',detail:'Ingredientes'},
  {id:2,name:'Embalagens Silva',phone:'(17) 96666-1122',email:'vendas@embalagens.com',detail:'Embalagens'},
];

const nav=[
  ['Painel','⌂'],['Vendas','V'],['Contas a receber','$'],['Despesas','D'],
  ['Produtos','P'],['Clientes','C'],['Fornecedores','F'],['Relatórios','R'],
] as const;
const brl=(v:number)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const today=()=>new Date().toLocaleDateString('pt-BR');

function load<T>(key:string,fallback:T):T{
  if(typeof window==='undefined')return fallback;
  try{return JSON.parse(localStorage.getItem(key)||'') as T}catch{return fallback}
}

export default function Home(){
  const [active,setActive]=useState('Painel');
  const [modal,setModal]=useState<Modal>(null);
  const [toast,setToast]=useState('');
  const [sales,setSales]=useState<Sale[]>(initialSales);
  const [expenses,setExpenses]=useState<Expense[]>(initialExpenses);
  const [products,setProducts]=useState<Product[]>(initialProducts);
  const [clients,setClients]=useState<Person[]>(initialClients);
  const [suppliers,setSuppliers]=useState<Person[]>(initialSuppliers);
  const [ready,setReady]=useState(false);

  useEffect(()=>{
    setSales(load('andre-sales',initialSales));setExpenses(load('andre-expenses',initialExpenses));
    setProducts(load('andre-products',initialProducts));setClients(load('andre-clients',initialClients));
    setSuppliers(load('andre-suppliers',initialSuppliers));setReady(true);
  },[]);
  useEffect(()=>{if(!ready)return;localStorage.setItem('andre-sales',JSON.stringify(sales));localStorage.setItem('andre-expenses',JSON.stringify(expenses));localStorage.setItem('andre-products',JSON.stringify(products));localStorage.setItem('andre-clients',JSON.stringify(clients));localStorage.setItem('andre-suppliers',JSON.stringify(suppliers));},[ready,sales,expenses,products,clients,suppliers]);

  const totals=useMemo(()=>{
    const sold=sales.reduce((a,b)=>a+b.total,0),received=sales.reduce((a,b)=>a+b.paid,0),spent=expenses.reduce((a,b)=>a+b.value,0);
    return {sold,received,receivable:sold-received,spent,profit:sold-spent};
  },[sales,expenses]);
  const flash=(message:string)=>{setToast(message);setTimeout(()=>setToast(''),2600)};
  const openNew=()=>setModal(active==='Vendas'?'sale':active==='Despesas'?'expense':active==='Produtos'?'product':active==='Clientes'?'client':active==='Fornecedores'?'supplier':'sale');
  const primaryLabel=active==='Vendas'?'+ Nova venda':active==='Despesas'?'+ Nova despesa':active==='Produtos'?'+ Novo produto':active==='Clientes'?'+ Novo cliente':active==='Fornecedores'?'+ Novo fornecedor':active==='Contas a receber'?'Registrar pagamento':'+ Nova venda';
  const primaryAction=()=>active==='Contas a receber'?setActive('Contas a receber'):openNew();

  const pay=(id:number)=>{setSales(v=>v.map(s=>s.id===id?{...s,paid:s.total}:s));flash('Pagamento registrado com sucesso!')};
  const resetData=()=>{setSales(initialSales);setExpenses(initialExpenses);setProducts(initialProducts);setClients(initialClients);setSuppliers(initialSuppliers);flash('Dados de demonstração restaurados.')};

  return <main className="app-shell">
    <aside className="sidebar">
      <img className="brand-logo" src="./andre-logo.png" alt="André Roscas" />
      <nav aria-label="Navegação principal">{nav.map(([item,icon])=><button key={item} className={active===item?'nav-item active':'nav-item'} onClick={()=>setActive(item)}><span className="nav-icon">{icon}</span><span>{item}</span></button>)}</nav>
      <div className="profile"><strong>André</strong><span>Administrador</span></div>
    </aside>

    <section className="workspace">
      <header className="topbar">
        <div><p className="eyebrow">ANDRÉ ROSCAS ERP</p><h1>{active}</h1><p>{subtitle(active)}</p></div>
        <div className="header-actions"><span className="period">Agosto de 2026</span><button className="gold-button" onClick={primaryAction}>{primaryLabel}</button></div>
      </header>
      {active==='Painel'&&<Dashboard totals={totals} sales={sales} setActive={setActive} setModal={setModal}/>} 
      {active==='Vendas'&&<SalesView sales={sales} totals={totals} open={()=>setModal('sale')}/>} 
      {active==='Contas a receber'&&<Receivables sales={sales} pay={pay} total={totals.receivable}/>} 
      {active==='Despesas'&&<ExpensesView expenses={expenses} total={totals.spent} open={()=>setModal('expense')}/>} 
      {active==='Produtos'&&<ProductsView products={products} open={()=>setModal('product')}/>} 
      {active==='Clientes'&&<PeopleView title="Clientes cadastrados" people={clients} sales={sales} kind="client" open={()=>setModal('client')}/>} 
      {active==='Fornecedores'&&<PeopleView title="Fornecedores cadastrados" people={suppliers} kind="supplier" open={()=>setModal('supplier')}/>} 
      {active==='Relatórios'&&<Reports totals={totals} expenses={expenses}/>} 
      <footer><span>André Roscas ERP • gestão simples para um negócio doce</span><button className="text-button" onClick={resetData}>Restaurar demonstração</button></footer>
    </section>
    {modal&&<ModalForm type={modal} close={()=>setModal(null)} products={products} clients={clients} suppliers={suppliers} addSale={v=>{setSales(s=>[v,...s]);flash('Venda registrada!')}} addExpense={v=>{setExpenses(s=>[v,...s]);flash('Despesa registrada!')}} addProduct={v=>{setProducts(s=>[v,...s]);flash('Produto cadastrado!')}} addClient={v=>{setClients(s=>[v,...s]);flash('Cliente cadastrado!')}} addSupplier={v=>{setSuppliers(s=>[v,...s]);flash('Fornecedor cadastrado!')}}/>}
    {toast&&<div className="toast" role="status">✓ {toast}</div>}
  </main>
}

function subtitle(a:string){return ({Painel:'Visão rápida das suas vendas e finanças.',Vendas:'Registre pedidos, pagamentos e saldos em aberto.','Contas a receber':'Acompanhe cobranças e pagamentos parciais.',Despesas:'Registre compras e saídas do caixa.',Produtos:'Gerencie produtos prontos, receitas e custos.',Clientes:'Organize contatos e histórico de compras.',Fornecedores:'Centralize contatos e condições de compra.',Relatórios:'Compare vendas, gastos e lucro.'} as Record<string,string>)[a]}

function Kpis({totals}:{totals:{sold:number,received:number,receivable:number,spent:number,profit:number}}){return <div className="kpi-grid">{[['Vendas',totals.sold,'orange'],['Recebido',totals.received,'green'],['A receber',totals.receivable,'yellow'],['Lucro previsto',totals.profit,'gold']].map(([l,v,c])=><article className="kpi-card" key={l as string}><span className={`kpi-dot ${c}`}/><div><span>{l as string}</span><strong>{brl(v as number)}</strong></div></article>)}</div>}

function Dashboard({totals,sales,setActive,setModal}:{totals:any,sales:Sale[],setActive:(v:string)=>void,setModal:(v:Modal)=>void}){return <>
  <Kpis totals={totals}/><div className="dashboard-grid"><article className="welcome-card"><div><span className="badge">PAINEL DE GESTÃO</span><h2>Seu negócio, organizado com carinho.</h2><p>Controle vendas, recebimentos, despesas, produtos e fornecedores em um só lugar.</p><div className="button-row"><button className="dark-button" onClick={()=>setModal('sale')}>+ Nova venda</button><button className="outline-button" onClick={()=>setActive('Relatórios')}>Ver relatórios</button></div></div><img src="./andre-logo.png" alt="Logo André Roscas" /></article>
  <article className="panel summary-card"><h3>Resumo financeiro</h3>{[['Recebido',totals.received,'green-text'],['A receber',totals.receivable,'yellow-text'],['Despesas',totals.spent,'red-text'],['Lucro',totals.profit,'green-text']].map(([a,b,c])=><div className="summary-row" key={a as string}><span>{a as string}</span><strong className={c as string}>{brl(b as number)}</strong></div>)}</article></div>
  <div className="two-columns"><article className="panel"><div className="panel-title"><h3>Vendas recentes</h3><button className="text-button" onClick={()=>setActive('Vendas')}>Ver todas</button></div><DataTable headers={['Cliente','Produtos','Total','Situação']}>{sales.slice(0,4).map(s=><tr key={s.id}><td><strong>{s.client}</strong></td><td>{s.qty} × {s.product}</td><td><strong>{brl(s.total)}</strong></td><td><Status sale={s}/></td></tr>)}</DataTable></article><article className="panel"><h3>Fluxo previsto</h3><div className="mini-chart">{[32,52,41,68,59,82].map((v,i)=><span key={i} style={{height:`${v}%`}}/>)}</div><div className="chart-legend"><span>Vendas</span><strong>{brl(totals.sold)}</strong></div></article></div>
  </>}

function SalesView({sales,totals,open}:{sales:Sale[],totals:any,open:()=>void}){return <><Kpis totals={totals}/><article className="panel page-panel"><div className="panel-title"><div><h3>Lista de vendas</h3><p>As contas a receber são criadas automaticamente.</p></div><button className="gold-button" onClick={open}>+ Registrar venda</button></div><DataTable headers={['Data','Cliente','Produtos','Total','Recebido','Saldo','Situação']}>{sales.map(s=><tr key={s.id}><td>{s.date}</td><td><strong>{s.client}</strong></td><td>{s.qty} × {s.product}</td><td>{brl(s.total)}</td><td className="green-text">{brl(s.paid)}</td><td className="red-text">{brl(s.total-s.paid)}</td><td><Status sale={s}/></td></tr>)}</DataTable></article></>}

function Receivables({sales,pay,total}:{sales:Sale[],pay:(id:number)=>void,total:number}){const pending=sales.filter(s=>s.paid<s.total);return <><div className="three-kpis"><SmallKpi label="Total a receber" value={brl(total)} tone="yellow"/><SmallKpi label="Clientes pendentes" value={String(pending.length)} tone="orange"/><SmallKpi label="Em atraso" value={brl(pending.filter((_,i)=>i>0).reduce((a,b)=>a+b.total-b.paid,0))} tone="red"/></div><article className="panel page-panel"><div className="panel-title"><h3>Pendências por cliente</h3><span className="hint">Clique em receber para quitar o saldo</span></div><DataTable headers={['Cliente','Venda','Valor original','Pago','Saldo','Status','Ação']}>{pending.map(s=><tr key={s.id}><td><strong>{s.client}</strong></td><td>#{String(s.id).padStart(4,'0')}</td><td>{brl(s.total)}</td><td>{brl(s.paid)}</td><td className="red-text"><strong>{brl(s.total-s.paid)}</strong></td><td><Status sale={s}/></td><td><button className="small-button" onClick={()=>pay(s.id)}>Receber</button></td></tr>)}</DataTable>{!pending.length&&<Empty text="Nenhuma conta pendente. Tudo recebido!"/>}</article></>}

function ExpensesView({expenses,total,open}:{expenses:Expense[],total:number,open:()=>void}){return <><div className="three-kpis"><SmallKpi label="Despesas do mês" value={brl(total)} tone="red"/><SmallKpi label="Pagas" value={brl(total)} tone="green"/><SmallKpi label="A pagar" value={brl(0)} tone="yellow"/></div><div className="content-split"><article className="panel page-panel"><div className="panel-title"><h3>Lançamentos</h3><button className="gold-button" onClick={open}>+ Nova despesa</button></div><DataTable headers={['Data','Fornecedor','Categoria','Descrição','Valor']}>{expenses.map(e=><tr key={e.id}><td>{e.date}</td><td><strong>{e.supplier}</strong></td><td>{e.category}</td><td>{e.description}</td><td className="red-text"><strong>{brl(e.value)}</strong></td></tr>)}</DataTable></article><article className="panel side-card"><h3>Despesas por categoria</h3><div className="donut"><span>{brl(total)}</span></div>{Array.from(new Set(expenses.map(e=>e.category))).map(c=><div className="summary-row" key={c}><span>{c}</span><strong>{brl(expenses.filter(e=>e.category===c).reduce((a,b)=>a+b.value,0))}</strong></div>)}</article></div></>}

function ProductsView({products,open}:{products:Product[],open:()=>void}){const [selected,setSelected]=useState(products[0]?.id);const p=products.find(x=>x.id===selected)||products[0];return <div className="content-split products-layout"><article className="panel page-panel"><div className="panel-title"><h3>Produtos cadastrados</h3><button className="gold-button" onClick={open}>+ Novo produto</button></div><div className="product-list">{products.map(item=><button key={item.id} className={selected===item.id?'product-item selected':'product-item'} onClick={()=>setSelected(item.id)}><div><strong>{item.name}</strong><span>{item.type}</span></div><strong>{brl(item.price)}</strong></button>)}</div></article><article className="panel recipe-card">{p&&<><span className="badge">{p.type}</span><h2>{p.name}</h2><div className="recipe-kpis"><div><span>Preço</span><strong>{brl(p.price)}</strong></div><div><span>Custo</span><strong className="red-text">{brl(p.cost)}</strong></div><div><span>Lucro/un.</span><strong className="green-text">{brl(p.price-p.cost)}</strong></div></div><h3>Ingredientes / detalhes</h3><p className="recipe-text">{p.ingredients||'Produto pronto para revenda.'}</p><div className="margin-box"><span>Margem estimada</span><strong>{Math.round((p.price-p.cost)/p.price*100)}%</strong></div></>}</article></div>}

function PeopleView({title,people,sales=[],kind,open}:{title:string,people:Person[],sales?:Sale[],kind:'client'|'supplier',open:()=>void}){const [selected,setSelected]=useState(people[0]?.id);const p=people.find(x=>x.id===selected)||people[0];const balance=p?sales.filter(s=>s.client===p.name).reduce((a,b)=>a+b.total-b.paid,0):0;return <><div className="three-kpis"><SmallKpi label={kind==='client'?'Clientes ativos':'Fornecedores ativos'} value={String(people.length)} tone="orange"/><SmallKpi label={kind==='client'?'Com saldo pendente':'Compras no mês'} value={kind==='client'?String(sales.filter(s=>s.paid<s.total).length):brl(8)} tone="yellow"/><SmallKpi label={kind==='client'?'Total a receber':'Contas a pagar'} value={kind==='client'?brl(sales.reduce((a,b)=>a+b.total-b.paid,0)):brl(0)} tone={kind==='client'?'red':'green'}/></div><div className="content-split"><article className="panel page-panel"><div className="panel-title"><h3>{title}</h3><button className="gold-button" onClick={open}>+ Novo cadastro</button></div><div className="people-list">{people.map(x=><button key={x.id} className={selected===x.id?'person-row selected':'person-row'} onClick={()=>setSelected(x.id)}><span className="avatar">{x.name[0]}</span><div><strong>{x.name}</strong><span>{x.phone}</span></div><span className="tag">{x.detail}</span></button>)}</div></article><article className="panel details-card">{p&&<><span className="avatar large">{p.name[0]}</span><h2>{p.name}</h2><span className="active-tag">Ativo</span><dl><div><dt>Telefone</dt><dd>{p.phone}</dd></div><div><dt>E-mail</dt><dd>{p.email}</dd></div><div><dt>{kind==='client'?'Saldo em aberto':'Categoria'}</dt><dd className={balance?'red-text':''}>{kind==='client'?brl(balance):p.detail}</dd></div></dl><button className="outline-button">Editar cadastro</button></>}</article></div></>}

function Reports({totals,expenses}:{totals:any,expenses:Expense[]}){return <><Kpis totals={totals}/><div className="two-columns reports"><article className="panel"><h3>Vendas × despesas × lucro</h3><div className="bar-chart">{[['Vendas',totals.sold,'orange'],['Recebido',totals.received,'green'],['Despesas',totals.spent,'red'],['Lucro',totals.profit,'gold']].map(([l,v,c])=><div key={l as string}><strong>{brl(v as number)}</strong><span className={c as string} style={{height:`${Math.max(18,(v as number)/Math.max(1,totals.sold)*260)}px`}}/><small>{l as string}</small></div>)}</div></article><article className="panel"><h3>Resultado do período</h3>{[['Vendas brutas',totals.sold,''],['(-) Despesas',totals.spent,'red-text'],['(=) Lucro previsto',totals.profit,'green-text'],['Valores a receber',totals.receivable,'yellow-text']].map(([l,v,c])=><div className="report-row" key={l as string}><span>{l as string}</span><strong className={c as string}>{brl(v as number)}</strong></div>)}<button className="gold-button full" onClick={()=>window.print()}>Imprimir relatório</button><p className="print-note">O lucro previsto considera os valores ainda não recebidos.</p></article></div><article className="panel"><div className="panel-title"><h3>Relatório de despesas</h3><span>{expenses.length} lançamento(s)</span></div><DataTable headers={['Data','Fornecedor','Categoria','Descrição','Valor']}>{expenses.map(e=><tr key={e.id}><td>{e.date}</td><td>{e.supplier}</td><td>{e.category}</td><td>{e.description}</td><td className="red-text"><strong>{brl(e.value)}</strong></td></tr>)}</DataTable></article></>}

function DataTable({headers,children}:{headers:string[],children:React.ReactNode}){return <div className="table-wrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>}
function Status({sale}:{sale:Sale}){const left=sale.total-sale.paid;return <span className={left<=0?'status paid':sale.paid>0?'status partial':'status unpaid'}>{left<=0?'Pago':sale.paid>0?'Parcial':'Não pago'}</span>}
function SmallKpi({label,value,tone}:{label:string,value:string,tone:string}){return <article className="kpi-card"><span className={`kpi-dot ${tone}`}/><div><span>{label}</span><strong>{value}</strong></div></article>}
function Empty({text}:{text:string}){return <div className="empty"><span>✓</span><p>{text}</p></div>}

function ModalForm({type,close,products,clients,suppliers,addSale,addExpense,addProduct,addClient,addSupplier}:{type:Exclude<Modal,null>,close:()=>void,products:Product[],clients:Person[],suppliers:Person[],addSale:(v:Sale)=>void,addExpense:(v:Expense)=>void,addProduct:(v:Product)=>void,addClient:(v:Person)=>void,addSupplier:(v:Person)=>void}){
  const submit=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const fd=new FormData(e.currentTarget);const g=(k:string)=>String(fd.get(k)||'');const n=(k:string)=>Number(fd.get(k)||0);const id=Date.now();
    if(type==='sale')addSale({id,date:today(),client:g('client'),product:g('product'),qty:n('qty'),total:n('total'),paid:n('paid')});
    if(type==='expense')addExpense({id,date:today(),supplier:g('supplier'),category:g('category'),description:g('description'),value:n('value')});
    if(type==='product')addProduct({id,name:g('name'),type:g('productType') as Product['type'],price:n('price'),cost:n('cost'),ingredients:g('ingredients')});
    if(type==='client')addClient({id,name:g('name'),phone:g('phone'),email:g('email'),detail:'Cliente ativo'});
    if(type==='supplier')addSupplier({id,name:g('name'),phone:g('phone'),email:g('email'),detail:g('category')});close();};
  const titles={sale:'Registrar nova venda',expense:'Registrar nova despesa',product:'Cadastrar produto',client:'Cadastrar cliente',supplier:'Cadastrar fornecedor'};
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section className="modal" role="dialog" aria-modal="true" aria-label={titles[type]}><div className="modal-head"><div><span className="eyebrow">ANDRÉ ROSCAS ERP</span><h2>{titles[type]}</h2></div><button className="close" onClick={close} aria-label="Fechar">×</button></div><form onSubmit={submit}>
    {type==='sale'&&<><Field label="Cliente"><select name="client" required>{clients.map(c=><option key={c.id}>{c.name}</option>)}</select></Field><Field label="Produto"><select name="product" required>{products.map(p=><option key={p.id}>{p.name}</option>)}</select></Field><div className="form-grid"><Field label="Quantidade"><input name="qty" type="number" min="1" defaultValue="1" required/></Field><Field label="Valor total"><input name="total" type="number" step="0.01" min="0" required/></Field></div><Field label="Valor pago agora"><input name="paid" type="number" step="0.01" min="0" defaultValue="0" required/></Field></>}
    {type==='expense'&&<><Field label="Fornecedor"><select name="supplier" required>{suppliers.map(s=><option key={s.id}>{s.name}</option>)}</select></Field><div className="form-grid"><Field label="Categoria"><select name="category"><option>Ingredientes</option><option>Embalagens</option><option>Transporte</option><option>Outros</option></select></Field><Field label="Valor"><input name="value" type="number" step="0.01" required/></Field></div><Field label="Descrição"><textarea name="description" required/></Field></>}
    {type==='product'&&<><Field label="Nome do produto"><input name="name" required/></Field><div className="form-grid"><Field label="Tipo"><select name="productType"><option>Produzido</option><option>Pronto</option></select></Field><Field label="Preço de venda"><input name="price" type="number" step="0.01" required/></Field></div><Field label="Custo estimado"><input name="cost" type="number" step="0.01" required/></Field><Field label="Ingredientes / detalhes"><textarea name="ingredients"/></Field></>}
    {(type==='client'||type==='supplier')&&<><Field label={type==='client'?'Nome completo':'Nome / Razão social'}><input name="name" required/></Field><div className="form-grid"><Field label="Telefone / WhatsApp"><input name="phone" required/></Field><Field label="E-mail"><input name="email" type="email"/></Field></div>{type==='supplier'&&<Field label="Categoria principal"><select name="category"><option>Ingredientes</option><option>Embalagens</option><option>Transporte</option><option>Outros</option></select></Field>}</>}
    <div className="modal-actions"><button type="button" className="outline-button" onClick={close}>Cancelar</button><button className="gold-button">Salvar cadastro</button></div>
  </form></section></div>}
function Field({label,children}:{label:string,children:React.ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
