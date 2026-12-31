import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import USUARIO_ID from '@salesforce/user/Id';
import buscarCompromissos from '@salesforce/apex/AgendaController.buscarCompromissos';
import { refreshApex } from '@salesforce/apex';
import { subscribe, unsubscribe, MessageContext } from 'lightning/messageService';
import COMPROMISSO_SALVO from '@salesforce/messageChannel/CompromissoSalvo__c';

const CORES = ['#0176d3', '#2e844a', '#9050e9', '#ba0517', '#0b827c'];

export default class Agenda extends LightningElement {
    eventos = [];
    usuarioIds = [USUARIO_ID];
    idsVisiveis = [USUARIO_ID];
    inicio;
    fim;
    resposta;
    inscricao;

    @wire(MessageContext) contexto;

    connectedCallback(){
        this.inscricao = subscribe(this.contexto, COMPROMISSO_SALVO, () => refreshApex(this.resposta));
    }

    disconnectedCallback(){
        unsubscribe(this.inscricao);
    }

    adicionarPessoa(evento){
        const usuarioId = evento.detail.usuarioId;
        if (this.usuarioIds.includes(usuarioId)) return;

        this.usuarioIds = [...this.usuarioIds, usuarioId];
        this.idsVisiveis = [...this.idsVisiveis, usuarioId];
    }

    alternarPessoa(evento){
        const { usuarioId, visivel } = evento.detail;

        if(visivel){
            this.idsVisiveis = [...this.idsVisiveis, usuarioId];
        } else {
            this.idsVisiveis = this.idsVisiveis.filter((id) => id !== usuarioId);
        }
    }

    corDaPessoa(usuarioId){
        const posicao = this.usuarioIds.indexOf(usuarioId);
        return CORES[posicao % CORES.length];
    }

    tratarPeriodo(evento){
        this.inicio = evento.detail.inicio;
        this.fim = evento.detail.fim;
    }

    @wire(buscarCompromissos, { usuarioIds: '$idsVisiveis', inicio: '$inicio', fim: '$fim' })
    receberCompromissos(resposta){
        this.resposta = resposta;
        const { data, error } = resposta;
        
        if(data){
            this.eventos = data.map((compromisso) => ({
                ...compromisso,
                cor: this.corDaPessoa(compromisso.donoId)
            }));
        } else if (error){
            this.dispatchEvent(new ShowToastEvent({
                title: 'Erro ao buscar compromissos',
                message: error.body?.message,
                variant: 'error'
            }));
        }
    }
}