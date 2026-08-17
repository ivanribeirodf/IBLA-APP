// expo-server-sdk é ESM-only ("type": "module", sem build CJS), mas o
// backend roda em CommonJS. Um `import` estático no topo do arquivo falha
// na compilação (TS1479), então centralizamos aqui um `import()` dinâmico
// (funciona em CJS a partir do Node 12+) por trás de um cache simples, para
// não pagar esse custo a cada chamada nem duplicar a lógica pelos módulos
// que precisam da SDK. Os tipos também vêm por consulta inline
// (`typeof import(...)`) pelo mesmo motivo — um `import type ... from`
// estático exigiria um atributo `resolution-mode` (TS1541/1542) para
// importar tipos de um pacote ESM a partir de um arquivo CommonJS.
type ExpoModule = typeof import(
  "expo-server-sdk",
  { with: { "resolution-mode": "import" } }
);
type ExpoInstance = InstanceType<ExpoModule["Expo"]>;

let expoModulePromise: Promise<ExpoModule> | undefined;

function getExpoModule(): Promise<ExpoModule> {
  if (!expoModulePromise) {
    expoModulePromise = import("expo-server-sdk");
  }
  return expoModulePromise;
}

/** Instância singleton do client de push da Expo. */
let expoInstancePromise: Promise<ExpoInstance> | undefined;

export function getExpo(): Promise<ExpoInstance> {
  if (!expoInstancePromise) {
    expoInstancePromise = getExpoModule().then((mod) => new mod.Expo());
  }
  return expoInstancePromise;
}

export async function isExpoPushToken(token: string): Promise<boolean> {
  const { Expo } = await getExpoModule();
  return Expo.isExpoPushToken(token);
}
