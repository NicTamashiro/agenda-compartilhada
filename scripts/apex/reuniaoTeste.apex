Event reuniao = new Event(
    Subject = 'Reuniao teste',
    StartDateTime = Datetime.newInstance(2026, 12, 23, 14, 0, 0),
    EndDateTime = Datetime.newInstance(2026, 12, 23, 15, 0, 0),
    ShowAs = 'Busy'
);
insert reuniao;

List<EventRelation> convites = new List<EventRelation>();
for (User convidado : [SELECT Id FROM User WHERE Name IN ('Clara Teste', 'Pedro Teste')]) {
    convites.add(new EventRelation(EventId = reuniao.Id, RelationId = convidado.Id));
}
insert convites;
