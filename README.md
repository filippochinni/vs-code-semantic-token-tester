# VS Code Semantic Tokens Tester

This extension aims to fix and expand the **Semantic Tokens Sample** module from [VS Code Extension Samples](https://github.com/microsoft/vscode-extension-samples) provided by the Visual Studio Code team.

Thanks to the new features added by this extension, not only the original design is expanded and the original problems are fixed, but now the idea can be used not only to test Semantic Token Highlighting functioning for new languages but also to test and design new Color Themes.

### Limitations of the original "Semantic Tokens Sample"

The original extension lacked support for all Token Types and Token Modifiers but those which were subject of the ultra-specific sample it was covering.

Only a very limited amount of Token Types and Token Modifiers were available to test, and most importantly, adding any new (valid) Token Type or Token Modifier would not result in their highlighting working, as the "engine" was not designed to handle them.

The original "engine" uses two limited whitelists, respectively `tokenTypesLegend` and `tokenModifiersLegend`, which only cover for the bare minimum Tokens to run the sample.

### Problems of the original "Semantic Tokens Sample"

In VS Code, a component called `DocumentSemanticTokensProvider` is responsible for providing Tokens to the editor (so that they can be highlighted).

The way tokens are encoded is particularly complex and unintuitive for optimization reasons. Skipping other now-not-in-focus details about the encoding process, for each token, its Token Modifiers are encoded in a single `uint32` number (32-bit unsigned integer).

Basically, assuming there are, for example, 20 possible Token Modifiers, for the current token, each n-th bit of the `uint32` number will be set to 1 if the current token has the n-th Token Modifier, or 0 if it does not; in other words each Token Modifier is a label that can be either present or not for each token, and each token can have multiple labels at once.
The problems arise from the fact that there are way more of 20 possible Token Modifiers, actually there are more than 32. If the Token Modifiers list for a document is longer than 32 members, only the first 32 are able to be encoded in the `uint32` number, the rest will be ignored. When this happens, if the correct Token Modifiers' index is greater than 32, the token will not be highlighted correctly, a seemingly random Token Modifier will be applied instead.

## Features

### Complete List of Semantic Token Types and Token Modifiers

A full list of templates for all the Semantic Token Types, ready to be pasted into the user's `settings.json` file.
The list is obtained from different complementary sources, including:
- Official VS Code API Documentation
- All the code completions hints for `editor.semanticTokenColorCustomizations` property in Settings
- Additional non-documented Tokens by using the **Developer: Inspect Editor Tokens and Scopes** command on various tokens in various code files.

### Full Support for all known Token Types and Token Modifiers

Expands the original sample's "engine" by adding every Token Type and Token Modifier to the respective`tokenTypesLegend` and `tokenModifiersLegend` arrays.
Fixes the original sample's "engine" problem with Token Modifiers by separating them in 4 different groups, to be toggled by the user depending on which of the 4 Token List files they want to test.


## How to Run and Use

Launch the extension (`F5`) and open any file in the `sample` folder. Depending on the color theme you are using, the Tokens will be highlighted in different colors, might even not be highlighted at all if Semantic Highlighting is disabled for that theme. (Reminder that the multiple test files only exist because of the Token Modifiers problem, and Token Types are always all correctly highlighted in all files)

Start editing `settings.json` under the `editor.semanticTokenColorCustomizations` property to change color and style of both Token Types and Token Modifiers (and combinations). In the snippet below, there is an example of modification. Use the featured list to have templates for all the Token Types and Token Modifiers.

```jsonc
"editor.semanticTokenColorCustomizations": {
	"enabled": true, //Enables for ALL themes
	"rules": {
		"*.static": {
			"foreground": "#ff0000",
			"fontStyle": "bold"
		},
		"type": {
			"foreground": "#00aa00"
		}
	}
}
```

In order to switch between the 4 Token Modifiers groups, open `extension.ts` and uncomment the `tokenModifiersLegend` array you want to use (comment the others if any is active). Restart the extension, now the file corresponding to the active Token Modifiers group will have the Token Modifiers highlighted correctly.



## Potential Improvements

- Making the switch between the 4 `tokenModifiersLegend` dynamic as the user switches between the 4 Token List files.

- Overriding or possibly fully rewriting the whole `vscode.DocumentSemanticTokensProvider` to allow more than 32 Token Modifiers to be handled at once. While this might be impossible to do without heavily impacting performance, it would be useful for the specific use case of this extension.
