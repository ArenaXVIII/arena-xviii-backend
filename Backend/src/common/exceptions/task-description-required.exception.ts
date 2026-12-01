export class TaskDescriptionRequiredException extends Error {
  constructor() {
    super('A descricao da tarefa e obrigatoria.');
  }
}
