import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import USUARIO_ID from '@salesforce/user/Id';
import buscarCompromissos from '@salesforce/apex/AgendaController.buscarCompromissos';

export default class Agenda extends LightningElement {
    eventos = [];
    usuarioIds = [USUARIO_ID];
    inicio;
    fim;

    adicionarPessoa(evento){
        const usuarioId = evento.detail.usuarioId;
        if (this.usuarioIds.includes(usuarioId)) return;

        this.usuarioIds = [...this.usuarioIds, usuarioId];
    }

    tratarPeriodo(evento){
        this.inicio = evento.detail.inicio;
        this.fim = evento.detail.fim;
    }

    @wire(buscarCompromissos, { usuarioIds: '$usuarioIds', inicio: '$inicio', fim: '$fim' })
    receberCompromissos({ data, error }){
        if(data){
            this.eventos = data;
        } else if (error){
            this.dispatchEvent(new ShowToastEvent({
                title: 'Erro ao buscar compromissos',
                message: error.body?.message,
                variant: 'error'
            }));
        }
    }
}