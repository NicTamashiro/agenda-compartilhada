public with sharing class EventoSelector {

    public static List<Event> buscarPorUsuarios(Set<Id> usuarioIds, Datetime inicio, Datetime fim) {
        return [
            SELECT Id, Subject, OwnerId, Owner.Name, StartDateTime, EndDateTime, IsAllDayEvent, ShowAs
            FROM Event
            WHERE OwnerId IN :usuarioIds
                AND StartDateTime < :fim
                AND EndDateTime > :inicio
            ORDER BY StartDateTime
        ];
    }
}
