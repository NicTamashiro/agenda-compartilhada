import { LightningElement } from 'lwc';

export default class SeletorPessoas extends LightningElement {
    tratarEscolha(evento){
        const usuarioId = evento.detail.recordId;
        if(!usuarioId) return;

        this.dispatchEvent(new CustomEvent('pessoaadicionada', {
            detail: { usuarioId: usuarioId }
        }));
    }
}