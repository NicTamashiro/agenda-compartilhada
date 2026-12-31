public with sharing class AgendaController {
    public class Compromisso {
        @AuraEnabled public String id;
        @AuraEnabled public String titulo;
        @AuraEnabled public String inicio;
        @AuraEnabled public String fim;
        @AuraEnabled public String donoNome;
        @AuraEnabled public String donoId;
    }

    @AuraEnabled(cacheable=true)
    public static List<Compromisso> buscarCompromissos(List<Id> usuarioIds, Datetime inicio, Datetime fim){
        List<Compromisso> compromissos = new List<Compromisso>();

        for(Event evento : EventoSelector.buscarPorUsuarios(new Set<Id> (usuarioIds), inicio, fim)){
            compromissos.add(converter(evento));
        }
        return compromissos;
    }

    @AuraEnabled
    public static Id criarCompromisso(String titulo, Datetime inicio, Datetime fim, List<Id> convidadoIds, Boolean confirmado){
        if(confirmado != true){
            List<Id> participantes = new List<Id>{ UserInfo.getUserId() };
            participantes.addAll(convidadoIds);

            if(!buscarConflitos(participantes, inicio, fim).isEmpty()){
                throw new AuraHandledException('Alguem ja tem compromisso nesse horario.');
            }
        }
        
        Event evento = new Event(
            Subject = titulo,
            StartDateTime = inicio,
            EndDateTime = fim,
            OwnerId = UserInfo.getUserId()
        );

        try {
            insert evento;
            List<EventRelation> convites = new List<EventRelation>();
            for(Id convidadoId : convidadoIds){
                convites.add(new EventRelation(EventId = evento.Id, RelationId = convidadoId));
            }
            insert convites;
        } catch (DmlException erro){
            throw new AuraHandledException(erro.getDmlMessage(0));
        }
        return evento.Id;
    }

    @AuraEnabled
    public static List<Compromisso> buscarConflitos(List<Id> usuarioIds, Datetime inicio, Datetime fim){
        List<Compromisso> conflitos = new List<Compromisso>();

        for(Event evento : EventoSelector.buscarPorUsuarios(new Set<Id>(usuarioIds), inicio, fim)){
            if(evento.ShowAs == 'Free') continue;
            conflitos.add(converter(evento));
        }
        return conflitos;
    }

    private static Compromisso converter(Event evento){
        Compromisso item = new Compromisso();
        item.id = evento.Id;
        item.titulo = evento.Subject;
        item.inicio = evento.StartDateTime.format('yyyy-MM-dd\'T\'HH:mm:ss');
        item.fim = evento.EndDateTime.format('yyyy-MM-dd\'T\'HH:mm:ss');   
        item.donoNome = evento.Owner.Name;
        item.donoId = evento.OwnerId;
        return item; 
    }
}