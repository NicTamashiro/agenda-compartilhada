import { LightningElement, api } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import FULLCALENDAR from '@salesforce/resourceUrl/fullCalendarV6';

export default class Calendario extends LightningElement {
    isInicializado = false;
    calendario;
    _eventos = [];

    @api
    get eventos(){
        return this._eventos;
    }
    set eventos(valor){
        this._eventos = valor || [];
        this.atualizarEventos();
    }

    atualizarEventos(){
        if (!this.calendario) return;
        this.calendario.removeAllEventSources();
        this.calendario.addEventSource(this._eventos.map((evento) => ({
            id: evento.id,
            title: evento.titulo,
            start: evento.inicio,
            end: evento.fim
        })));
    }

    renderedCallback(){
        if(this.isInicializado) return;
        this.isInicializado = true;
        this.inicializar();
    }

    async inicializar(){
        try {
            await loadScript(this, FULLCALENDAR);

            this.calendario = new window.FullCalendar.Calendar(this.refs.calendario, {
                initialView: 'timeGridWeek'
            });
            this.calendario.render();
            this.atualizarEventos();

        } catch (erro) {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Erro ao carregar o calendario',
                message: erro.message,
                variant: 'error'
            }));
        }
    }
}