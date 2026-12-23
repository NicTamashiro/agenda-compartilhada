@IsTest
private class EventoSelectorTest {
    
    private static final Datetime INICIO = Datetime.newInstance(2026, 12, 23, 8, 0, 0);
    private static final Datetime FIM = Datetime.newInstance(2026, 12, 23, 18, 0, 0);

    private static void criarEvento(Integer horaInicio, Integer horaFim){
        insert new Event(
            Subject = 'Teste',
            OwnerId = UserInfo.getUserId(),
            StartDateTime = Datetime.newInstance(2026, 12, 23, horaInicio, 0, 0),
            EndDateTime = Datetime.newInstance(2026, 12, 23, horaFim, 0, 0)
        );
    }

    private static List<Event> buscar(){
        return EventoSelector.buscarPorUsuarios(new Set<Id>{
            UserInfo.getUserId() }, INICIO, FIM);
    }
    
    @IsTest
    static void deveTrazerEventoDentroDoPeriodo(){
        criarEvento(14, 15);

        List<Event> eventos = buscar();

        Assert.areEqual(1, eventos.size(), 'Evento dentro do perido deveria aparecer');
    }

    @IsTest
    static void deveTrazerEventoQueCobreOPeriodoInteiro(){
        criarEvento(7, 20);

        List<Event> eventos = buscar();

        Assert.areEqual(1, eventos.size(), 'Evento que cobre o periodo inteiro deve aparecer');
    }
    
    @IsTest
    static void naoDeveTrazerEventoQueComecaNoFimDoPeriodo(){
        criarEvento(18, 19);

        List<Event> eventos = buscar();

        Assert.areEqual(0, eventos.size(), 'Nao deve aparecer evento que comeca no fim do periodo');
    }

    @IsTest
    static void naoDeveTrazerEventoQueTerminaNoInicioDoPeriodo(){
        criarEvento(7, 8);

        List<Event> eventos = buscar();

        Assert.areEqual(0, eventos.size(), 'Nao deve aparecer evento que termina no inicio do periodo');
    }
}