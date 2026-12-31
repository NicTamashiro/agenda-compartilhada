import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent'
import criarCompromisso from '@salesforce/apex/AgendaController.criarCompromisso';
import USUARIO_ID from '@salesforce/user/Id';
import buscarConflitos from '@salesforce/apex/AgendaController.buscarConflitos';
import { publish, MessageContext } from 'lightning/messageService';
import COMPROMISSO_SALVO from '@salesforce/messageChannel/CompromissoSalvo__c';

export default class NovoCompromisso extends LightningElement {
    titulo;
    inicio;
    fim;
    convidadoIds = [];
    salvando = false;
    conflitos = [];
    confirmado = false;
    @wire(MessageContext) contexto;

    get temConflitos(){
        return this.conflitos.length > 0;
    }

    tratarMudanca(evento){
        this[evento.target.name] = evento.target.value;
        this.conflitos = [];
    }

    adicionarConvidado(evento){
        const usuarioId = evento.detail.usuarioId;

        if(usuarioId == USUARIO_ID){
            this.mostrarAviso('Voce ja participa', 'Quem cria o compromisso nao precisa ser convidado.', 'info');
            return;
        }

        if(this.convidadoIds.includes(usuarioId)) return;

        this.convidadoIds = [...this.convidadoIds, usuarioId];
        this.conflitos = [];
    }

    removerConvidado(evento){
        const usuarioId = evento.detail.usuarioId;
        this.convidadoIds = this.convidadoIds.filter((id) => id !== usuarioId);
        this.conflitos = [];
    }

    camposValidos(){
        const campos = [...this.template.querySelectorAll('lightning-input')];
        return campos.every((campo) => campo.reportValidity());
    }

    async salvar(){
        if(this.salvando || !this.camposValidos()) return;
        this.salvando = true;

        try{
            if(!this.confirmado){
                this.conflitos = await buscarConflitos({
                    usuarioIds: [USUARIO_ID, ...this.convidadoIds],
                    inicio: this.inicio,
                    fim: this.fim
                });
                if(this.temConflitos) return;
            }

            await criarCompromisso({ titulo: this.titulo, inicio: this.inicio, fim: this.fim, convidadoIds: this.convidadoIds, confirmado: this.confirmado });
            this.mostrarAviso('Compromisso criado', this.titulo, 'success');
            publish(this.contexto, COMPROMISSO_SALVO, {});
            this.limpar();
        } catch (erro){
            this.mostrarAviso('Erro ao criar compromisso', erro.body?.message, 'error');
        } finally {
            this.salvando = false;
        }
    }

    async confirmar(){
        this.confirmado = true;
        await this.salvar();
        this.confirmado = false;
    }

    limpar(){
        this.titulo = '';
        this.inicio = null;
        this.fim = null;
        this.convidadoIds = [];
        this.conflitos = [];
    }

    mostrarAviso(title, message, variant){
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}