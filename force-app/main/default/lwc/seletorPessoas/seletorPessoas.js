import { LightningElement, api } from 'lwc';

export default class SeletorPessoas extends LightningElement {
    @api rotulo = 'Adicionar pessoa';

    tratarEscolha(evento){
        const usuarioId = evento.detail.recordId;
        if(!usuarioId) return;

        this.dispatchEvent(new CustomEvent('pessoaadicionada', {
            detail: { usuarioId: usuarioId }
        }));

        evento.target.clearSelection();
    }
}