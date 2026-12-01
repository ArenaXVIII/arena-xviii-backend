export class TaskNotFoundException extends Error {
  constructor() {
    super('Tarefa nao encontrada.');
  }
}
