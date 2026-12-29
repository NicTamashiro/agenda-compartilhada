import { LightningElement, api, wire } from 'lwc';
import {getRecord, getFieldValue } from 'lightning/uiRecordApi';
import NOME from '@salesforce/schema/User.Name';

export default class ItemPessoa extends LightningElement {
    @api usuarioId;

    @wire(getRecord, { recordId: '$usuarioId', fields: [NOME ] })
    usuario;

    tratarMudanca(evento){
        this.dispatchEvent(new CustomEvent('pessoaalternada', {
            detail: {
                usuarioId: this.usuarioId,
                visivel: evento.detail.checked
            }
        }));
    }

    get nome(){
        return getFieldValue(this.usuario.data, NOME);
    }
}