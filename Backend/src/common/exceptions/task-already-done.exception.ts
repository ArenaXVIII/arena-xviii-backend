export class TaskAlreadyDoneException extends Error {
  constructor() {
    super('A tarefa ja esta concluida.');
  }
}
