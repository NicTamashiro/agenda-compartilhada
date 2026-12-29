import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent'
import criarCompromisso from '@salesforce/apex/AgendaController.criarCompromisso';

export default class NovoCompromisso extends LightningElement {
    titulo;
    inicio;
    fim;

    tratarMudanca(evento){
        this[evento.target.name] = evento.target.value;
    }

    async salvar(){
        try{
            await criarCompromisso({ titulo: this.titulo, inicio: this.inicio, fim: this.fim });
            this.mostrarAviso('Compromisso criado', this.titulo, 'success');
        } catch (erro){
            this.mostrarAviso('Erro ao criar compromisso', erro.body?.message, 'error');
        }
    }

    mostrarAviso(title, message, variant){
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}