import { DomainError } from '../errors/DomainError';

export class Name {
  private constructor(public readonly value: string) {}

  static create(name: string, fieldName: string): Name {
    if (!name || name.trim().length === 0) {
      throw new DomainError(`Поле '${fieldName}' не може бути порожнім.`);
    }

    const regex = /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ\s\.\-]+$/; 
    if (!regex.test(name)) {
      throw new DomainError(`Поле '${fieldName}' містить недопустимі символи (дозволені лише літери).`);
    }

    if (name.length < 2 || name.length > 50) {
      throw new DomainError(`Поле '${fieldName}' повинно містити від 2 до 50 символів.`);
    }

    return new Name(name.trim());
  }
}