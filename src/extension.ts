import * as vscode from 'vscode';

const tokenTypes = new Map<string, number>();
const tokenModifiers = new Map<string, number>();

const legend = (function() {
    const tokenTypesLegend = [
        'comment',       'string',           'keyword',
        'number',        'regexp',           'operator',
        'namespace',     'type',             'struct',
        'class',         'interface',        'enum',
        'typeParameter', 'function',         'method',
        'decorator',     'macro',            'variable',
        'parameter',     'property',         'label',
        'enumMember',    'event',            'constant',
        'emphasis',      'entity',           'invalid',
        'markup',        'meta',             'punctuation',
        'storage',       'strong',           'support',
        'annotation',    'annotationMember', 'arrow',
        'bracket',       'builtinConstant',  'clsParameter',
        'colon',         'curlybrace',       'intrinsic',
        'magicFunction', 'modifier',         'module',
        'parenthesis',   'record',           'recordComponent',
        'selfParameter', 'semicolon',        'tomlArrayKey',
        'tomlTableKey'
    ];
	tokenTypesLegend.forEach((tokenType, index) => tokenTypes.set(tokenType, index));

    // const tokenModifiersLegend = [
		//     'abstract',        'annotation',    'arithmetic',
		//     'assignment',      'async',         'attribute-name',
		//     'block',           'bold',          'builtin',
		//     'call',            'callable',      'cast',
		//     'changed',         'character',     'class',
		//     'classMember',     'const',         'constant',
		//     'constructor',     'continuation',  'control',
		//     'declaration',     'decorator',     'deleted',
		//     'deprecated',      'documentation', 'double',
		//     'enumMember',      'escape',        'float',
		//     'function',        'generic',       'heading',
		//     'hex',             'illegal',       'importDeclaration',
		//     'inherited-class', 'inline',        'inserted',
		//     'integer',         'interpolated',  'italic',
		//     'keywordArgument', 'language',      'link',
		//     'list',            'logical',       'method',
		//     'modification',    'modifier',      'name',
		//     'native',          'new',           'numbered',
		//     'numeric',         'octal',         'operator',
		//     'other',           'overridden',    'parameter',
		//     'preprocessor',    'private',       'property-name',
		//     'protected',       'public',        'quote',
		//     'quoted',          'raw',           'readonly',
		//     'readwrite',       'regexp',        'return-type',
		//     'rgb-value',       'section',       'selector',
		//     'separator',       'single',        'static',
		//     'tag',             'terminator',    'triple',
		//     'type',            'typeArgument',  'typeHint',
		//     'typeHintComment', 'underline',     'unnumbered',
		//     'unquoted',        'variable',      'definition',
		//     'defaultLibrary'
		// ];

		// Token List 1
		const tokenModifiersLegend = [
			'abstract', 'async', 'builtin',
			'callable', 'classMember', 'const',
			'constructor', 'declaration', 'decorator',
			'defaultLibrary', 'definition', 'deprecated',
			'documentation', 'enumMember', 'generic',
			'importDeclaration', 'keywordArgument',
			'modification', 'native', 'overridden',
			'private', 'protected', 'public',
			'readonly', 'static', 'typeArgument',
			'typeHint', 'typeHintComment'
		];

		// Token List 2
		// const tokenModifiersLegend = [
		//     'declaration', 'documentation', 'readonly',
		//     'static', 'abstract', 'deprecated', 'modification',
		//     'async', 'character', 'escape',
		//     'numeric', 'float', 'hex',
		//     'integer', 'octal', 'other',
		//     'regexp', 'rgb-value', 'name',
		//     'class', 'function', 'method',
		//     'section', 'selector', 'tag',
		//     'type', 'attribute-name', 'inherited-class'
		// ];

		// Token List 3
		// const tokenModifiersLegend = [
		//     'deprecated', 'illegal', 'control',
		//     'operator', 'arithmetic', 'assignment',
		//     'logical', 'new', 'other',
		//     'bold', 'changed', 'deleted',
		//     'heading', 'inline', 'raw',
		//     'inserted', 'italic', 'list',
		//     'numbered', 'unnumbered', 'quote',
		//     'underline', 'link', 'block',
		//     'cast', 'class', 'function',
		//     'function-call', 'preprocessor', 'return-type',
		//     'selector', 'tag', 'type', 'type.annotation'
		// ];

		// Token List 4
		// const tokenModifiersLegend = [
		//     'definition', 'string', 'begin',
		//     'end', 'separator', 'continuation',
		//     'terminator', 'modifier', 'type',
		//     'interpolated', 'other', 'quoted',
		//     'double', 'single', 'triple',
		//     'regexp', 'unquoted', 'class',
		//     'constant', 'function', 'property-name',
		//     'variable', 'language', 'name',
		//     'readwrite', 'parameter'
		// ];
	tokenModifiersLegend.forEach((tokenModifier, index) => tokenModifiers.set(tokenModifier, index));

	return new vscode.SemanticTokensLegend(tokenTypesLegend, tokenModifiersLegend);
})();

export function activate(context: vscode.ExtensionContext) {
	context.subscriptions.push(vscode.languages.registerDocumentSemanticTokensProvider({ language: 'semanticLanguage' }, new DocumentSemanticTokensProvider(), legend));
}

interface IParsedToken {
	line: number;
	startCharacter: number;
	length: number;
	tokenType: string;
	tokenModifiers: string[];
}

class DocumentSemanticTokensProvider implements vscode.DocumentSemanticTokensProvider {
	async provideDocumentSemanticTokens(document: vscode.TextDocument, _token: vscode.CancellationToken): Promise<vscode.SemanticTokens> {
		const allTokens = this._parseText(document.getText());
		const builder = new vscode.SemanticTokensBuilder();
		allTokens.forEach((token) => {
			builder.push(token.line, token.startCharacter, token.length, this._encodeTokenType(token.tokenType), this._encodeTokenModifiers(token.tokenModifiers));
		});
		return builder.build();
	}

	private _encodeTokenType(tokenType: string): number {
		if (tokenTypes.has(tokenType)) {
			return tokenTypes.get(tokenType)!;
		} else if (tokenType === 'notInLegend') {
			return tokenTypes.size + 2;
		}
		return 0;
	}

	private _encodeTokenModifiers(strTokenModifiers: string[]): number {
		let result = 0;
		for (const tokenModifier of strTokenModifiers) {
			if (tokenModifiers.has(tokenModifier)) {
				result = result | (1 << tokenModifiers.get(tokenModifier)!);
			} else if (tokenModifier === 'notInLegend') {
				result = result | (1 << tokenModifiers.size + 2);
			}
		}
		return result;
	}

	private _parseText(text: string): IParsedToken[] {
		const r: IParsedToken[] = [];
		const lines = text.split(/\r\n|\r|\n/);
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];
			let currentOffset = 0;
			do {
				const openOffset = line.indexOf('[', currentOffset);
				if (openOffset === -1) {
					break;
				}
				const closeOffset = line.indexOf(']', openOffset);
				if (closeOffset === -1) {
					break;
				}
				const tokenData = this._parseTextToken(line.substring(openOffset + 1, closeOffset));
				r.push({
					line: i,
					startCharacter: openOffset + 1,
					length: closeOffset - openOffset - 1,
					tokenType: tokenData.tokenType,
					tokenModifiers: tokenData.tokenModifiers
				});
				currentOffset = closeOffset;
				// eslint-disable-next-line no-constant-condition
			} while (true);
		}
		return r;
	}

	private _parseTextToken(text: string): { tokenType: string; tokenModifiers: string[]; } {
		const parts = text.split('.');
		return {
			tokenType: parts[0],
			tokenModifiers: parts.slice(1)
		};
	}
}

