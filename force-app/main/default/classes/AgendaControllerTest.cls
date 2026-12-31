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

    @IsTest
    static void deveCriarCompromisso(){
        Id novoId = AgendaController.criarCompromisso('Novo', INICIO, FIM, new List<Id>(), false);


        Event gravado = [SELECT Subject, OwnerId, StartDateTime, EndDateTime From Event WHERE Id = :novoId];

        Assert.areEqual('Novo', gravado.Subject, 'Deveria gravar o titulo');
        Assert.areEqual(UserInfo.getUserId(), gravado.OwnerId, 'Deveria ser quem criou');
        Assert.areEqual(INICIO, gravado.StartDateTime, 'Deveria gravar o inicio');
        Assert.areEqual(FIM, gravado.EndDateTime, 'Deveria gravar o fim');
    }

    @IsTest
    static void naoDeveCriarComFimAntesDoInicio(){
        try{
            AgendaController.criarCompromisso('Invertido', FIM, INICIO, new List<Id>(), false);
            Assert.fail('Deveria ter recusado');
        } catch (AuraHandledException erro){
            Assert.areEqual(0, [SELECT COUNT() FROM Event WHERE Subject = 'Invertido'], 'Nao deveria gravar nada');
        }
    }

    @IsTest
    static void deveConvidarPessoas(){
        User convidado = [SELECT Id FROM User WHERE IsActive = true AND UserType = 'Standard' AND Id != :UserInfo.getUserId() LIMIT 1];

        Id novoId = AgendaController.criarCompromisso('Com convidado', INICIO, FIM, new List<Id>{ convidado.Id }, false);

        List<EventRelation> convites = [SELECT RelationId FROM EventRelation WHERE EventId = :novoId];
        
        Assert.areEqual(1, convites.size(), 'Deveria criar um convite');
        Assert.areEqual(convidado.Id, convites[0].RelationId, 'O convite deveria ser da pessoa escolhida');
    }

    private static List<AgendaController.Compromisso> buscarConflitos(Integer horaInicio, Integer horaFim){
        return AgendaController.buscarConflitos(
            new List<Id>{ UserInfo.getUserId() },
            Datetime.newInstance(2026, 12, 23, horaInicio, 0, 0),
            Datetime.newInstance(2026, 12, 23, horaFim, 0, 0)
        );
    }

    @IsTest
    static void deveAcharConflitoQuandoHorariosSeCruzam(){
        criarEvento(14, 16);

        List<AgendaController.Compromisso> conflitos = buscarConflitos(15, 17);

        Assert.areEqual(1, conflitos.size(), 'Deveria achar um conflito');
        Assert.areEqual('Teste', conflitos[0].titulo, 'Deveria dizer qual eh o compromisso');
    }

    @IsTest
    static void naoDeveAcharConflitoQuandoHorariosSeEncostam(){
        criarEvento(14, 15);

        List<AgendaController.Compromisso> conflitos = buscarConflitos(15, 16);

        Assert.areEqual(0, conflitos.size(), 'Nao deveria achar conflito');
    }

    @IsTest
    static void naoDeveAcharConflitoComEventoLivre(){
        criarEvento(14, 15);
        Event evento = [SELECT Id FROM Event WHERE Subject = 'Teste' LIMIT 1];
        evento.ShowAs = 'Free';
        update evento;

        Assert.areEqual(0, buscarConflitos(14, 15).size(), 'Horario livre nao e conflito');
    }

    @IsTest
    static void naoDeveCriarComConflitosSemConfirmar(){
        criarEvento(14, 15);

        try {
            AgendaController.criarCompromisso('Sobreposto', INICIO, FIM, new List<Id>(), false);
            Assert.fail('Deveria ter recusado');
        } catch (AuraHandledException erro){
            Assert.areEqual(0, [SELECT COUNT() FROM Event WHERE Subject = 'Sobreposto'], 'Nao deveria gravar');
        }
    }

    @IsTest
    static void deveCriarComConflitoConfirmado(){
        criarEvento(14, 15);

        AgendaController.criarCompromisso('Sobreposto', INICIO, FIM, new List<Id>(), true);

        Assert.areEqual(1, [SELECT COUNT() FROM Event WHERE Subject = 'Sobreposto'], 'Deveria gravar');
    }
}