export type Company=string;
export type CompanyRecord={id:string;name:string;active:boolean};
export type CipaaContact={id:string;company:Company;name:string};
export type GiftRequest={id:string;institutionId:string;beneficiary:string;giftName:string;details:string;points:number;status:'available'|'reserved'|'delivered';donor?:string;group?:string;reservedAt?:string;deliveredAt?:string;reservedBy?:string;deliveredBy?:string};
export type Need={id:string;name:string;unit:string;target:number;received:number;points:number;specification?:string;openingReceived?:number;mode?:'target'|'free'};
export type Institution={id:string;name:string;description:string;beneficiaryKind?:'unspecified'|'children'|'elderly'|'people';beneficiaryCount?:number;needs:Need[];gifts?:GiftRequest[]};
export type BeneficiaryGroup={label:string;girls:number;boys:number;institutionId?:string};
export type Campaign={id:string;title:string;subtitle:string;description:string;start:string;end:string;status:'draft'|'published'|'closed';accent:string;banner:string;institutions:Institution[];beneficiaries?:BeneficiaryGroup[];rankingBy:'setor'|'andar'|'gerencia'|'equipe';rankingMode:'quantity'|'points';showItemPoints?:boolean;giftDeliveryDeadline?:string;cipaaContacts?:CipaaContact[];publicRanking?:{name:string;score:number}[];companies?:CompanyRecord[];groups?:{id:string;name:string}[];};
export type Donation={id:string;campaignId:string;institutionId:string;needId:string;quantity:number;donor:string;group:string;receivedBy:string;date:string;source?:'new'|'opening';};
export type Store={campaigns:Campaign[];archivedCampaigns?:{id:string;title:string;archivedAt:string;archivedBy:string}[];donations:Donation[];settings:{pinEnabled:boolean}};
export const uid=()=>Math.random().toString(36).slice(2,10);
export const initial:Store={campaigns:[{id:'natal-2026',title:'Faça você o Natal de alguém feliz!',subtitle:'Campanha de Natal • CIPAA',description:'Participe da nossa campanha de doação e ajude a levar mais cuidado, acolhimento e alegria para quem mais precisa.',start:'2026-11-13',end:'2026-12-20',status:'draft',accent:'#66b900',banner:'',rankingBy:'setor',rankingMode:'points',institutions:[{id:'inst-exemplo',name:'Instituição exemplo',description:'Substitua este cadastro pelas instituições participantes.',needs:[{id:'item-brinquedo',name:'Brinquedos',unit:'unidade(s)',target:100,received:0,points:1},{id:'item-cesta',name:'Cestas básicas',unit:'cesta(s)',target:50,received:0,points:5}]}]}],donations:[],settings:{pinEnabled:false}};
/** As doações financeiras são valores em reais, não quantidades físicas. */
export function isMoneyNeed(need:Pick<Need,'unit'>){
 const unit=(need.unit||'').normalize('NFKC').trim().toLocaleLowerCase('pt-BR').replace(/\\s+/g,'');
 return ['r
export function progress(a:number,b:number){return b>0?Math.min(100,Math.round(a/b*100)):0}
export function ranking(c:Campaign,donations:Donation[]){const map=new Map<string,number>();for(const d of donations.filter(d=>d.campaignId===c.id)){const need=c.institutions.flatMap(i=>i.needs).find(n=>n.id===d.needId);const group=c.rankingBy==='equipe'&&!(c.companies||[]).some(x=>x.name===d.group)?'Sem empresa definida':d.group;if(c.rankingMode==='quantity'&&need&&isMoneyNeed(need))continue;map.set(group,(map.get(group)||0)+d.quantity*(c.rankingMode==='points'?(need?.points??1):1));}for(const gift of c.institutions.flatMap(i=>i.gifts||[])){if(gift.status==='delivered'&&gift.group)map.set(gift.group,(map.get(gift.group)||0)+(c.rankingMode==='points'?gift.points:1))}return [...map].map(([name,score])=>({name,score})).sort((a,b)=>b.score-a.score)}
,'brl','real','reais','r$/unidade'].includes(unit);
}
export function moneyBRL(value:number){return value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
export function financialTotal(c:Campaign){
 const money=c.institutions.flatMap(i=>i.needs).filter(isMoneyNeed);
 const withGoal=money.filter(n=>n.mode!=='free');
 return {received:money.reduce((sum,n)=>sum+n.received,0),target:withGoal.reduce((sum,n)=>sum+n.target,0),count:money.length};
}
/** Metas físicas: nunca somar R$ com materiais ou presentes. */
export function total(c:Campaign){
 const needs=c.institutions.flatMap(i=>i.needs).filter(n=>n.mode!=='free'&&!isMoneyNeed(n));
 const gifts=c.institutions.flatMap(i=>i.gifts||[]);
 return {target:needs.reduce((a,n)=>a+n.target,0)+gifts.length,received:needs.reduce((a,n)=>a+n.received,0)+gifts.filter(g=>g.status==='delivered').length};
}
export function progress(a:number,b:number){return b>0?Math.min(100,Math.round(a/b*100)):0}
export function ranking(c:Campaign,donations:Donation[]){const map=new Map<string,number>();for(const d of donations.filter(d=>d.campaignId===c.id)){const need=c.institutions.flatMap(i=>i.needs).find(n=>n.id===d.needId);const group=c.rankingBy==='equipe'&&!(c.companies||[]).some(x=>x.name===d.group)?'Sem empresa definida':d.group;map.set(group,(map.get(group)||0)+d.quantity*(c.rankingMode==='points'?(need?.points??1):1));}for(const gift of c.institutions.flatMap(i=>i.gifts||[])){if(gift.status==='delivered'&&gift.group)map.set(gift.group,(map.get(gift.group)||0)+(c.rankingMode==='points'?gift.points:1))}return [...map].map(([name,score])=>({name,score})).sort((a,b)=>b.score-a.score)}
