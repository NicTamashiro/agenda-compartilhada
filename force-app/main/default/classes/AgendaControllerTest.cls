@isTest
private class AgendaControllerTest {

    private static final Datetime INICIO = Datetime.newInstance(2026,12,23,8,0,0);
    private static final Datetime FIM = Datetime.newInstance(2026,12,23,18,0,0);

    private static void criarEvento(Integer Horainicio, Integer Horafim){
        insert new Event(
            Subject = 'Teste',
            OwnerId = UserInfo.getUserId(),
            StartDateTime = Datetime.newInstance(2026, 12, 23, horaInicio, 0, 0),
            EndDateTime = Datetime.newInstance(2026, 12, 23, horaFim, 0, 0)
        );
    }

    private static List<AgendaController.Compromisso> buscar(){
        return AgendaController.buscarCompromissos(new List<id>{ UserInfo.getUserId() }, INICIO, FIM);
    }

    @IsTest
    static void deveDevolverHorarioNoFusoDoUsuario(){
        criarEvento(14, 15);

        List<AgendaController.Compromisso> compromissos = buscar();

        Assert.areEqual(1, compromissos.size(), 'Deveria trazer um compromisso');
        Assert.areEqual('2026-12-23T14:00:00', compromissos[0].inicio, 'Deveria vir no fuso do usuario');
        Assert.areEqual('Teste', compromissos[0].titulo, 'Deveria trazer \'Teste\'');
        Assert.areEqual('2026-12-23T15:00:00', compromissos[0].fim, 'Deveria vir no fuso do usuario');
    }
}