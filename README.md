# APSillyTools

English | [Français](README.fr.md)

A [SillyTavern](https://github.com/SillyTavern/SillyTavern) extension that adds macros to make branching scenarios easier to write.

Author: Alexandre Peyraud

| Macro | Purpose | Closest built-in macro |
|---|---|---|
| `{{chancepick}}` | **Stable** weighted draw: same result for a given chat and macro position | `{{pick}}` |
| `{{chancerandom}}` | Weighted draw **re-rolled** every time macros are evaluated | `{{random}}` |
| `{{ifselect}}` | Choice based on a value (`select / case`), with comparisons and a default result | nested `{{if}}` |

## Installation

In SillyTavern, open **Extensions**, click **Install extension** and paste:

```
https://github.com/Alecent/APSillyTools
```

More details, tests and manual installation: [INSTALL.md](INSTALL.md).

Tested with SillyTavern 1.19.1 and 1.20.1. Requires at least 1.19.0 and the new macro engine (enabled by default).

Messages are in English, or in French if SillyTavern is set to French.

## `chancepick` and `chancerandom`: weighted draws

### Syntax

Always write a weight, then its object, and so on:

```
{{chancepick::50::a sword::30::a bow, with arrows::20::a dagger}}
{{chancepick:50,sword,30,bow,20,dagger}}
```

- With `::`, objects can contain commas.
- With plain commas, write `\,` for a comma inside an object.
- `chancerandom` is written exactly the same way.

### Weights

Each weight is compared to the total, which always counts as 100%:

| Written as | Probabilities |
|---|---|
| `{{chancepick:1,a,2,b,3,c}}` | a 17%, b 33%, c 50% |
| `{{chancepick:100,a,100,b,200,c}}` | a 25%, b 25%, c 50% |
| `{{chancepick:50%,a,50%,b}}` | a 50%, b 50% |

- Decimals are accepted. With the comma syntax, write `12.5`, not `12,5`.
- A weight of `0` excludes the object.

#### A chance of getting nothing

A final weight without an object gives an empty result:

```
{{chancepick:50,sword,30,bow,20}}
```

Here, there is a 20% chance of getting nothing.

### Branching

**A weight can be a variable.** The probabilities then follow the story:

```
{{chancepick::{{getvar::danger}}::an ambush::50::a quiet road}}
```

With `danger` at 10, the ambush has a 17% chance. With `danger` at 150, it has a 75% chance.
The variable must exist: if it is empty, the macro shows an error.

**An object can contain other macros.** Only those of the drawn object are run, like in an `{{if}}`:

```
{{chancepick::70::The door opens.{{setvar::door::open}}::30::The door holds.{{setvar::door::closed}}}}
```

So `door` only gets the value of the chosen branch.

**The whole list can come from a variable**, containing for example `50,sword,50,bow`:

```
{{chancepick::{{getvar::loot}}}}
```

### When does the result of `chancepick` change?

It stays the same as long as the chat, the text and the position of the macro do not change. It can change if:

- you run the `/reroll-pick` command, which also rerolls every `{{pick}}` in the chat;
- you edit the text that contains the macro, even outside the macro itself;
- one of the weights changes, for example because it comes from a variable.

To keep a result for good, store it once in a variable:

```
{{if !{{getvar::weapon}}}}{{setvar::weapon::{{chancepick:50,sword,50,bow}}}}{{/if}}
```

## `ifselect`: choose based on a value

`ifselect` compares a reference to a list of values and returns the object of the first match. It works like `select / case`, or a chain of `elseif`, without nesting `{{if}}`.

```
{{ifselect::reference::value::object::value::object::...::default}}
```

```
{{ifselect::{{.color}}::1::white::2::black::3::grey::unknown}}
{{ifselect:{{.color}},1,white,2,black,3,grey,unknown}}
```

- A last item alone is the default result. Without it, if nothing matches, the result is empty, with no error.
- The reference, the values and the objects can contain macros and variables.
- As soon as an object contains a comma, use `::`.

### Possible values

| Value | Matches if the reference is |
|---|---|
| `red` | `red`, `Red` or `RED` (accents matter) |
| `5` | `5` or `5.0` |
| `>=20`, `>20`, `<=20`, `<20` | a number that meets the condition |
| `1\|2\|3` | any of the three values |

The first matching value wins, so order matters. Put `>=20` before `>=10`:

```
{{ifselect::{{.power}}::>=20::strong::>=10::average::weak}}
```

If the reference is not a number, a comparison like `>=20` is simply false.

### Running code

An object can contain several macros, over several lines. Only those of the chosen branch are run:

```
{{ifselect::{{.powertier}}
  ::>=20::
    {{setvar::leftHand::{{roll::1d20+10}}}}
    {{setvar::rightHand::{{roll::1d20+8}}}}
  ::>=10::
    {{setvar::leftHand::{{roll::1d20+5}}}}
    {{setvar::rightHand::{{roll::1d20+3}}}}
  ::nothing special
}}
```

Spaces and blank lines at the start and end of the result are removed: a branch made only of `setvar` leaves nothing in the prompt.

Always write macros with two braces: `{{{roll::1d20}}}` does not work.

## Errors

If a macro is written incorrectly, SillyTavern shows a notification and the macro gives an empty result: the error message is never sent to the model. The same error is not repeated for 30 seconds.

| Error | Example |
|---|---|
| Text where a weight is expected | `{{chancepick:50,red,green,20}}` |
| Empty weight | `{{chancepick::{{getvar::unknown}}::a::1::b}}` |
| Negative weight | `{{chancepick:-5,a,10,b}}` |
| All weights are 0 | `{{chancepick:0,a,0,b}}` |
| Empty list | `{{chancepick}}` |
| `ifselect` without a value and an object | `{{ifselect::red}}` |
| Comparison without a number | `{{ifselect::5::>abc::a}}` |

## Privacy

The extension runs entirely in SillyTavern. It contacts no server and collects nothing.

## Bugs and ideas

Open an [issue](https://github.com/Alecent/APSillyTools/issues).

## Code structure

```
manifest.json            Describes the extension to SillyTavern
index.js                 Entry point, holds the list of macros
src/macros/              One file per macro
src/core/                Shared code: list reading, draws, comparisons, notifications
locales/fr-fr.json       French translation of the messages (English, the default, is in the code)
```

To add a macro: create its file in `src/macros/`, then add it to the `MACROS` list in `index.js`.

## License

[AGPL-3.0](LICENSE), like SillyTavern.
