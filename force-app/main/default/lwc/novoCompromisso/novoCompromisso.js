import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent'
import criarCompromisso from '@salesforce/apex/AgendaController.criarCompromisso';
import USUARIO_ID from '@salesforce/user/Id';

export default class NovoCompromisso extends LightningElement {
    titulo;
    inicio;
    fim;
    convidadoIds = [];
    salvando = false;

    tratarMudanca(evento){
        this[evento.target.name] = evento.target.value;
    }

    adicionarConvidado(evento){
        const usuarioId = evento.detail.usuarioId;

        if(usuarioId == USUARIO_ID){
            this.mostrarAviso('Voce ja participa', 'Quem cria o compromisso nao precisa ser convidado.', 'info');
            return;
        }

        if(this.convidadoIds.includes(usuarioId)) return;

        this.convidadoIds = [...this.convidadoIds, usuarioId];
    }

    removerConvidado(evento){
        const usuarioId = evento.detail.usuarioId;
        this.convidadoIds = this.convidadoIds.filter((id) => id !== usuarioId);
    }

    async salvar(){
        if(this.salvando) return;
        this.salvando = true;

        try{
            await criarCompromisso({ titulo: this.titulo, inicio: this.inicio, fim: this.fim, convidadoIds: this.convidadoIds });
            this.mostrarAviso('Compromisso criado', this.titulo, 'success');
            this.limpar();
        } catch (erro){
            this.mostrarAviso('Erro ao criar compromisso', erro.body?.message, 'error');
        } finally {
            this.salvando = false;
        }
    }

    limpar(){
        this.titulo = '';
        this.inicio = null;
        this.fim = null;
        this.convidadoIds = [];
    }

    mostrarAviso(title, message, variant){
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}