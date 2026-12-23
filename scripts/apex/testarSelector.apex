Set<Id> usuariosIds = new Map<Id, User>([SELECT Id FROM User WHERE Name IN ('Clara Teste', 'Pedro Teste')]).KeySet();
Datetime inicio = Datetime.newInstance(2026, 12, 23, 8, 0, 0);
Datetime fim = Datetime.newInstance(2026, 12, 23, 18, 0, 0);

for (Event evento : EventoSelector.buscarPorUsuarios(usuariosIds, inicio, fim)){
    System.debug(evento.Owner.Name + ' | ' + evento.Subject + ' | ' + evento.StartDateTime.format());
}