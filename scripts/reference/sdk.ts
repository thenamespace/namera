import * as Arr from "effect/Array"
import ts from "typescript-5"

import { parseTsDoc, type TsDoc } from "./tsdoc.ts"

// The repository compiles with TypeScript 7 (tsgo), which has no compiler API; TypeScript 5.9 only parses here.

/** A type of a function's namespace (`Session.from.Options`): a table of its properties, or its declaration. */
export interface SdkNamespaceMember {
  readonly name: string
  readonly doc: TsDoc | undefined
  readonly signature: string
  /** Set for an interface of plain properties and methods. */
  readonly properties: ReadonlyArray<SdkProperty> | undefined
  readonly extends: string | undefined
}

/** One property of an interface, for an options or result table. */
export interface SdkProperty {
  readonly name: string
  readonly optional: boolean
  readonly type: string
  readonly summary: string
}

/** A documented export of an SDK module. */
export interface SdkExport {
  readonly name: string
  readonly doc: TsDoc
  readonly signature: string
  /** The types of `export declare namespace <name>`, when the module has one for this export. */
  readonly namespace: ReadonlyArray<SdkNamespaceMember>
}

/** A public module of the SDK, as one reference page. */
export interface SdkModule {
  /** The namespace it is exported as (`Session`). */
  readonly name: string
  readonly slug: string
  readonly title: string
  /** The package entry it is imported from (`@namera-ai/sdk/node`). */
  readonly entry: string
  readonly doc: TsDoc | undefined
  readonly exports: ReadonlyArray<SdkExport>
}

/** A barrel of the SDK and the package entry that serves it, in the order a module's entry is chosen. */
export const sdkBarrels: ReadonlyArray<{ readonly file: string; readonly entry: string }> = [
  { file: "index.ts", entry: "@namera-ai/sdk" },
  { file: "accounts/index.ts", entry: "@namera-ai/sdk/accounts" },
  { file: "keys/index.ts", entry: "@namera-ai/sdk/keys" },
  { file: "infra/index.ts", entry: "@namera-ai/sdk/infra" },
  { file: "decorators/index.ts", entry: "@namera-ai/sdk/decorators" },
  { file: "otel/index.ts", entry: "@namera-ai/sdk/otel" },
  { file: "node/index.ts", entry: "@namera-ai/sdk/node" },
  { file: "browser/index.ts", entry: "@namera-ai/sdk/browser" }
]

/** The sidebar groups of the SDK reference, by module slug. Error modules (`*-error`) form their own group. */
export const sdkGroups: ReadonlyArray<{ readonly title: string; readonly slugs: ReadonlyArray<string> }> = [
  { title: "Core", slugs: ["session", "policy", "grant", "grant-request"] },
  { title: "Accounts", slugs: ["kernel-account", "smart-account"] },
  { title: "Keys", slugs: ["session-key", "key", "keystore", "node-keystore", "browser-keystore"] },
  { title: "Infrastructure", slugs: ["bundler", "paymaster", "compat"] },
  { title: "Integrations", slugs: ["namera-actions", "otel"] }
]

const parse = (file: string, text: string) =>
  ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)

/** The `export * as Name from "./File.ts"` lines of a barrel: each module's name and path relative to the barrel. */
export const barrelModules = (file: string, text: string): Array<{ readonly name: string; readonly path: string }> =>
  Arr.flatMap(
    parse(file, text).statements,
    (statement) =>
      ts.isExportDeclaration(statement) && statement.exportClause !== undefined
        && ts.isNamespaceExport(statement.exportClause) && statement.moduleSpecifier !== undefined
        && ts.isStringLiteral(statement.moduleSpecifier) && !statement.isTypeOnly
        ? [{ name: statement.exportClause.name.text, path: statement.moduleSpecifier.text }]
        : []
  )

const docComments = (text: string, pos: number) =>
  Arr.filter(ts.getLeadingCommentRanges(text, pos) ?? [], (range) => text.startsWith("/**", range.pos))

const printer = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed })

const print = (node: ts.Node, source: ts.SourceFile) =>
  printer
    .printNode(ts.EmitHint.Unspecified, node, source)
    .replace(/^( {4})+/gm, (indent) => "  ".repeat(indent.length / 4))
    .replace(/;$/gm, "")

const isHidden = (node: ts.Node) =>
  ts.canHaveModifiers(node)
  && (ts.getModifiers(node) ?? []).some((modifier) =>
    modifier.kind === ts.SyntaxKind.PrivateKeyword || modifier.kind === ts.SyntaxKind.ProtectedKeyword
  )

/** A parameter as a declaration shows it: a default value becomes `?`. */
const declarationParameter = (parameter: ts.ParameterDeclaration) =>
  parameter.initializer === undefined ? parameter : ts.factory.updateParameterDeclaration(
    parameter,
    parameter.modifiers,
    parameter.dotDotDotToken,
    parameter.name,
    parameter.questionToken ?? ts.factory.createToken(ts.SyntaxKind.QuestionToken),
    parameter.type,
    undefined
  )

const functionType = (fn: ts.SignatureDeclarationBase) =>
  ts.factory.createFunctionTypeNode(
    fn.typeParameters,
    Arr.map(fn.parameters, declarationParameter),
    fn.type ?? ts.factory.createKeywordTypeNode(ts.SyntaxKind.UnknownKeyword)
  )

const exportDeclare = [
  ts.factory.createModifier(ts.SyntaxKind.ExportKeyword),
  ts.factory.createModifier(ts.SyntaxKind.DeclareKeyword)
]

/** `export declare const name: Type`, from a variable's annotation or its function initializer. */
const constSignature = (name: string, declaration: ts.VariableDeclaration, source: ts.SourceFile) => {
  const initializer = declaration.initializer
  const type = declaration.type
    ?? (initializer !== undefined && (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer))
      ? functionType(initializer)
      : undefined)
  if (type === undefined) {
    return `export declare const ${name}: typeof ${initializer === undefined ? "unknown" : print(initializer, source)}`
  }
  return print(
    ts.factory.createVariableStatement(
      exportDeclare,
      ts.factory.createVariableDeclarationList(
        [ts.factory.createVariableDeclaration(name, undefined, type)],
        ts.NodeFlags.Const
      )
    ),
    source
  )
}

const functionSignature = (fn: ts.FunctionDeclaration, source: ts.SourceFile) =>
  print(
    ts.factory.updateFunctionDeclaration(
      fn,
      fn.modifiers,
      fn.asteriskToken,
      fn.name,
      fn.typeParameters,
      Arr.map(fn.parameters, declarationParameter),
      fn.type,
      undefined
    ),
    source
  )

const renamed = (fn: ts.FunctionDeclaration, name: string) =>
  ts.factory.updateFunctionDeclaration(
    fn,
    exportDeclare,
    fn.asteriskToken,
    ts.factory.createIdentifier(name),
    fn.typeParameters,
    fn.parameters,
    fn.type,
    fn.body
  )

const classMember = (member: ts.ClassElement): ts.ClassElement | undefined => {
  if (isHidden(member) || (member.name !== undefined && ts.isPrivateIdentifier(member.name))) return undefined
  if (ts.isPropertyDeclaration(member)) {
    return ts.factory.updatePropertyDeclaration(
      member,
      member.modifiers,
      member.name,
      member.questionToken ?? member.exclamationToken,
      member.type,
      undefined
    )
  }
  if (ts.isMethodDeclaration(member)) {
    return ts.factory.updateMethodDeclaration(
      member,
      member.modifiers,
      member.asteriskToken,
      member.name,
      member.questionToken,
      member.typeParameters,
      Arr.map(member.parameters, declarationParameter),
      member.type,
      undefined
    )
  }
  if (ts.isGetAccessorDeclaration(member)) {
    return ts.factory.updateGetAccessorDeclaration(
      member,
      member.modifiers,
      member.name,
      member.parameters,
      member.type,
      undefined
    )
  }
  if (ts.isSetAccessorDeclaration(member)) {
    return ts.factory.updateSetAccessorDeclaration(member, member.modifiers, member.name, member.parameters, undefined)
  }
  if (ts.isConstructorDeclaration(member)) {
    return ts.factory.updateConstructorDeclaration(
      member,
      member.modifiers,
      Arr.map(member.parameters, declarationParameter),
      undefined
    )
  }
  return undefined
}

const classSignature = (node: ts.ClassDeclaration, source: ts.SourceFile) =>
  print(
    ts.factory.updateClassDeclaration(
      node,
      node.modifiers,
      node.name,
      node.typeParameters,
      node.heritageClauses,
      Arr.filter(Arr.map(node.members, classMember), (member) => member !== undefined)
    ),
    source
  )

const hasExport = (node: ts.Node) =>
  ts.canHaveModifiers(node)
  && (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)

const docAt = (text: string, node: ts.Node, skip: ReadonlySet<number>) => {
  const comment = Arr.last(Arr.filter(docComments(text, node.pos), (range) => !skip.has(range.pos)))
  return comment._tag === "Some" ? parseTsDoc(text.slice(comment.value.pos, comment.value.end)) : undefined
}

const namespaceMembers = (
  namespace: ts.ModuleDeclaration,
  text: string,
  source: ts.SourceFile
): Array<SdkNamespaceMember> => {
  const body = namespace.body
  if (body === undefined || !ts.isModuleBlock(body)) return []
  return Arr.flatMap(body.statements, (statement): Array<SdkNamespaceMember> => {
    const doc = docAt(text, statement, new Set())
    if (doc !== undefined && doc.tags["internal"] !== undefined) return []
    if (ts.isInterfaceDeclaration(statement)) {
      const plain = statement.members.every((member) =>
        (ts.isPropertySignature(member) || ts.isMethodSignature(member)) && !ts.isComputedPropertyName(member.name)
      )
      const typeParameters = statement.typeParameters === undefined
        ? ""
        : `<${Arr.join(Arr.map(statement.typeParameters, (parameter) => parameter.name.text), ", ")}>`
      return [{
        name: `${statement.name.text}${typeParameters}`,
        doc,
        signature: print(statement, source),
        extends: statement.heritageClauses === undefined
          ? undefined
          : Arr.join(
            Arr.flatMap(statement.heritageClauses, (clause) => Arr.map(clause.types, (type) => print(type, source))),
            ", "
          ),
        properties: plain
          ? Arr.map(statement.members, (member) => {
            const memberDoc = docAt(text, member, new Set())
            const type = ts.isPropertySignature(member)
              ? member.type === undefined ? "unknown" : print(member.type, source)
              : print(functionType(member as ts.MethodSignature), source)
            return {
              name: member.name?.getText(source) ?? "",
              optional: member.questionToken !== undefined,
              type,
              summary: memberDoc === undefined ? "" : memberDoc.summary
            }
          })
          : undefined
      }]
    }
    if (ts.isTypeAliasDeclaration(statement)) {
      return [{
        name: statement.name.text,
        doc,
        signature: print(statement, source),
        properties: undefined,
        extends: undefined
      }]
    }
    return []
  })
}

/** The documented exports of one module, its overview, and the namespaces of its functions. */
export const readModule = (
  options: {
    readonly file: string
    readonly text: string
    readonly name: string
    readonly entry: string
    readonly slug: string
    readonly title: string
  }
): SdkModule => {
  const { file, text } = options
  const source = parse(file, text)

  // The module's own comment comes first and has no `@category`; the first export's comment may follow it.
  const first = Arr.head(docComments(text, 0))
  const firstDoc = first._tag === "Some" ? parseTsDoc(text.slice(first.value.pos, first.value.end)) : undefined
  const moduleDoc = firstDoc !== undefined && firstDoc.tags["category"] === undefined ? firstDoc : undefined
  const skip = new Set(moduleDoc !== undefined && first._tag === "Some" ? [first.value.pos] : [])

  const locals = new Map<string, ts.VariableStatement | ts.FunctionDeclaration>()
  for (const statement of source.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) locals.set(declaration.name.text, statement)
      }
    } else if (ts.isFunctionDeclaration(statement) && statement.name !== undefined) {
      locals.set(statement.name.text, statement)
    }
  }

  const namespaces = new Map<string, Array<SdkNamespaceMember>>()
  const namespaceDocs = new Map<string, TsDoc | undefined>()
  const exports: Array<{ name: string; doc: TsDoc | undefined; signatures: Array<string> }> = []
  for (const statement of source.statements) {
    if (
      ts.isExportDeclaration(statement) && statement.moduleSpecifier === undefined &&
      statement.exportClause !== undefined && ts.isNamedExports(statement.exportClause)
    ) {
      for (const specifier of statement.exportClause.elements) {
        // `export { fn as function }`: a local declaration exported under another name.
        const local = locals.get((specifier.propertyName ?? specifier.name).getText(source))
        const name = specifier.name.getText(source)
        if (local === undefined) continue
        const signature = ts.isVariableStatement(local)
          ? constSignature(name, local.declarationList.declarations[0]!, source)
          : functionSignature(renamed(local, name), source)
        exports.push({ name, doc: docAt(text, specifier, skip), signatures: [signature] })
      }
      continue
    }
    if (!hasExport(statement)) continue
    const doc = docAt(text, statement, skip)

    if (ts.isModuleDeclaration(statement) && ts.isIdentifier(statement.name)) {
      namespaces.set(statement.name.text, namespaceMembers(statement, text, source))
      namespaceDocs.set(statement.name.text, doc)
    } else if (ts.isFunctionDeclaration(statement) && statement.name !== undefined) {
      const name = statement.name.text
      const previous = Arr.last(exports)
      const isOverloadSet = previous._tag === "Some" && previous.value.name === name
      // An implementation after its overloads is not part of the API.
      if (isOverloadSet && statement.body !== undefined) continue
      if (isOverloadSet) previous.value.signatures.push(functionSignature(statement, source))
      else exports.push({ name, doc, signatures: [functionSignature(statement, source)] })
    } else if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name)) continue
        exports.push({
          name: declaration.name.text,
          doc,
          signatures: [constSignature(declaration.name.text, declaration, source)]
        })
      }
    } else if (ts.isClassDeclaration(statement) && statement.name !== undefined) {
      exports.push({ name: statement.name.text, doc, signatures: [classSignature(statement, source)] })
    } else if (
      (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement) || ts.isEnumDeclaration(statement))
    ) {
      exports.push({ name: statement.name.text, doc, signatures: [print(statement, source)] })
    }
  }

  const documented: Array<SdkExport> = []
  for (const entry of exports) {
    if (entry.doc === undefined || entry.doc.tags["internal"] !== undefined) continue
    const namespaceName = namespaces.has(entry.name) ? entry.name : `${entry.name}_`
    const namespace = namespaces.get(namespaceName) ?? []
    namespaces.delete(namespaceName)
    documented.push({ name: entry.name, doc: entry.doc, signature: Arr.join(entry.signatures, "\n"), namespace })
  }
  // A namespace no export is named after (`Grant.lane`) is shared by several functions: it stands on its own.
  for (const [name, members] of namespaces) {
    const doc = namespaceDocs.get(name)
    if (doc === undefined || members.length === 0) continue
    documented.push({ name, doc, signature: "", namespace: members })
  }

  return {
    name: options.name,
    slug: options.slug,
    title: options.title,
    entry: options.entry,
    doc: moduleDoc,
    exports: documented
  }
}
