public with sharing class AgendaController {
    public class Compromisso {
        @AuraEnabled public String id;
        @AuraEnabled public String titulo;
        @AuraEnabled public String inicio;
        @AuraEnabled public String fim;
        @AuraEnabled public String donoNome;
    }

    @AuraEnabled(cacheable=true)
    public static List<Compromisso> buscarCompromissos(List<Id> usuarioIds, Datetime inicio, Datetime fim){
        List<Compromisso> compromissos = new List<Compromisso>();

        for(Event evento : EventoSelector.buscarPorUsuarios(new Set<Id> (usuarioIds), inicio, fim)){
            compromisso item = new Compromisso();
            item.id = evento.Id;
            item.inicio = evento.StartDateTime.format('yyyy-MM-dd\'T\'HH:mm:ss');
            item.titulo = evento.Subject;
            item.fim = evento.EndDateTime.format('yyyy-MM-dd\'T\'HH:mm:ss');
            item.donoNome = evento.Owner.Name;

            compromissos.add(item);
        }
        return compromissos;
    }
}