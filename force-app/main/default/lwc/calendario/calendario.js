import { LightningElement } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import FULLCALENDAR from '@salesforce/resourceUrl/fullCalendarV6';

export default class Calendario extends LightningElement {
    isInicializado = false;

    renderedCallback(){
        if(this.isInicializado) return;
        this.isInicializado = true;
        this.inicializar();
    }

    async inicializar(){
        try {
            await loadScript(this, FULLCALENDAR);

            const calendario = new window.FullCalendar.Calendar(this.refs.calendario, {
                initialView: 'timeGridWeek',
                events: [
                    { title: 'Reuniao de mentira', start: '2026-12-23T14:00:00', end: '2026-12-23T15:00:00' }
                ]
            });
            calendario.render();

        } catch (erro) {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Erro ao carregar o calendario',
                message: erro.message,
                variant: 'error'
            }));
        }
    }
}