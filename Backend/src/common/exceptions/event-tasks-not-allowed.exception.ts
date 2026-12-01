export class EventTasksNotAllowedException extends Error {
  constructor() {
    super('Tarefas so podem ser acompanhadas enquanto o evento esta em organizacao.');
  }
}
