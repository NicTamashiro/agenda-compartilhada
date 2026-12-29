import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import USUARIO_ID from '@salesforce/user/Id';
import buscarCompromissos from '@salesforce/apex/AgendaController.buscarCompromissos';

const CORES = ['#0176d3', '#2e844a', '#9050e9', '#ba0517', '#0b827c'];

export default class Agenda extends LightningElement {
    eventos = [];
    usuarioIds = [USUARIO_ID];
    idsVisiveis = [USUARIO_ID];
    inicio;
    fim;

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
    receberCompromissos({ data, error }){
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