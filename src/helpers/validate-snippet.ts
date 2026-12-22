import { BadRequestException } from '@nestjs/common';
import * as cheerio from 'cheerio';
import vm from 'node:vm';

type SnippetFunction = 'extract' | 'pageResolver';

const TIMEOUT_MS = 1000;

const TRANSLATIONS: [RegExp, string][] = [
  [/^(.+) is not defined$/, "'$1' no está definido"],
  [/^(.+) is not a function$/, "'$1' no es una función"],
  [/^Cannot read properties of (null|undefined) \(reading '(.+)'\)$/, "no se puede leer '$2' de $1"],
  [/^Identifier '(.+)' has already been declared$/, "'$1' ya fue declarado"],
  [/^Script execution timed out after (\d+)ms$/, 'tardó más de $1 ms en ejecutarse'],
  [/^Unexpected end of input$/, 'el código está incompleto, puede faltar cerrar una llave o un paréntesis'],
  [/^Unexpected token '(.+)'$/, "símbolo inesperado '$1'"],
  [/^Unexpected identifier '(.+)'$/, "palabra inesperada '$1'"],
  [/^Unexpected (string|number|template string)$/, 'hay un texto o número en un lugar inesperado'],
  [/^Invalid or unexpected token$/, 'hay un símbolo inválido o unas comillas sin cerrar'],
  [/^missing \) after argument list$/, "falta un ')' al final de los argumentos"],
];

const errorMessage = (error: unknown) => {
  const message = String((error as { message?: unknown } | null)?.message ?? error);
  const translation = TRANSLATIONS.find(([pattern]) => pattern.test(message));
  return translation ? message.replace(translation[0], translation[1]) : message;
};

export function validateSnippet(
  label: string,
  code: string,
  functionName: SnippetFunction,
) {
  let script: vm.Script;
  try {
    script = new vm.Script(code);
  } catch (error) {
    throw new BadRequestException(
      `${label}: el código no es JavaScript válido (${errorMessage(error)})`,
    );
  }

  let type: string;
  try {
    const context = vm.createContext({
      cheerio,
      request: { url: 'https://example.com/' },
      response: { body: '' },
    });
    script.runInContext(context, { timeout: TIMEOUT_MS });
    type = vm.runInContext(
      `typeof ${functionName} === 'function' ? Object.prototype.toString.call(${functionName}) : ''`,
      context,
      { timeout: TIMEOUT_MS },
    );
  } catch (error) {
    throw new BadRequestException(
      `${label}: el código falla al cargarse (${errorMessage(error)})`,
    );
  }

  if (type === '') {
    throw new BadRequestException(
      `${label}: tenés que definir una función llamada '${functionName}'`,
    );
  }
  if (type !== '[object Function]') {
    throw new BadRequestException(
      `${label}: '${functionName}' no puede ser async ni generadora`,
    );
  }
}
