export const entityToDomainArray = <T extends object, U>(
  entities: U[],
  ClassConstructor: new () => T,
): T[] => {
  return entities.map((entity) =>
    Object.assign(new ClassConstructor(), entity),
  );
};
