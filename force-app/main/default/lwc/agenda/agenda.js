import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import USUARIO_ID from '@salesforce/user/Id';
import buscarCompromissos from '@salesforce/apex/AgendaController.buscarCompromissos';

export default class Agenda extends LightningElement {
    eventos = [];
    usuarioIds = [USUARIO_ID];
    inicio = '2026-12-20T00:00:00.000Z';
    fim = '2027-01-03T00:00:00.000Z';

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