import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Controller, useForm } from "react-hook-form";

import Autocomplete from "./Autocomplete";
import { PROGRAMMING_LANGUAGES } from "../data/programmingLanguages";

afterEach(() => cleanup());

function renderControlled(
  props: Partial<React.ComponentProps<typeof Autocomplete>> = {}
) {
  const options = props.options ?? PROGRAMMING_LANGUAGES;

  function Wrapper() {
    const [value, setValue] = React.useState<string | null>(props.value ?? "");
    return (
      <Autocomplete
        options={options}
        label={props.label ?? "Search"}
        value={value}
        onChange={setValue}
        {...props}
      />
    );
  }

  render(<Wrapper />);
  const user = userEvent.setup();
  const input = screen.getByRole("textbox", { name: /^Search$/ });
  return { user, input };
}

async function typeAndOpen(
  user: ReturnType<typeof userEvent.setup>,
  input: HTMLElement,
  text: string
) {
  await user.click(input);
  await user.type(input, text);
}

describe("Autocomplete behaviour", () => {
  it("opens on focus", async () => {
    const { user, input } = renderControlled();
    await user.click(input);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("filters options (case-insensitive)", async () => {
    const { user, input } = renderControlled();
    await typeAndOpen(user, input, "A");

    const opts = screen
      .getAllByRole("option")
      .map((o) => o.textContent)
      .sort();
    expect(opts).toEqual(["Java", "JavaScript"].sort());
  });

  it("shows empty state when no matches", async () => {
    const { user, input } = renderControlled({
      options: ["Swift", "Python"],
      noResultsText: "No matches",
    });

    await typeAndOpen(user, input, "zzz");
    expect(screen.getByRole("option")).toHaveTextContent("No matches");
  });

  it("click selects and closes", async () => {
    const { user, input } = renderControlled({ options: ["Swift", "Python"] });

    await typeAndOpen(user, input, "SWI");
    await user.click(screen.getByRole("option", { name: "Swift" }));

    expect(input).toHaveValue("Swift");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("ArrowDown/Up moves active option (aria-selected)", async () => {
    const { user, input } = renderControlled({
      options: ["Swift", "JavaScript", "Python"],
    });

    await typeAndOpen(user, input, "a");

    await user.keyboard("{ArrowDown}");
    expect(
      screen
        .getAllByRole("option")
        .some((el) => el.getAttribute("aria-selected") === "true")
    ).toBe(true);

    await user.keyboard("{ArrowDown}{ArrowUp}");
    expect(
      screen
        .getAllByRole("option")
        .some((el) => el.getAttribute("aria-selected") === "true")
    ).toBe(true);
  });

  it("'Enter' selects active option and closes", async () => {
    const { user, input } = renderControlled({
      options: ["Swift", "JavaScript", "Python"],
    });

    await typeAndOpen(user, input, "wi");
    await user.keyboard("{ArrowDown}{Enter}");

    expect(input).toHaveValue("Swift");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("'Escape' closes and clears (current impl)", async () => {
    const { user, input } = renderControlled({ options: ["Swift", "Python"] });

    await typeAndOpen(user, input, "App");
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  it("clear button clears and closes", async () => {
    const { user, input } = renderControlled({ options: ["Swift", "Python"] });

    await typeAndOpen(user, input, "Swift");
    await user.click(screen.getByRole("button", { name: /clear search/i }));

    expect(input).toHaveValue("");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});

describe("Autocomplete + RHF (Controller)", () => {
  type FormValues = { language: string };

  function RHFForm({ required = false, defaultLanguage = "" }) {
    const { control, handleSubmit, reset, formState } = useForm<FormValues>({
      defaultValues: { language: defaultLanguage },
    });

    return (
      <form onSubmit={handleSubmit(() => {})}>
        <Controller
          name="language"
          control={control}
          rules={required ? { required: "Required" } : undefined}
          render={({ field }) => (
            <Autocomplete
              label="language"
              options={["Swift", "JavaScript", "Python"]}
              value={field.value ?? ""}
              onChange={(v) => field.onChange(v ?? "")}
              onBlur={field.onBlur}
              error={formState.errors.language?.message}
            />
          )}
        />
        <button type="submit">Submit</button>
        <button type="button" onClick={() => reset()}>
          Reset
        </button>
        <output data-testid="error">
          {formState.errors.language?.message ?? ""}
        </output>
      </form>
    );
  }

  it("writes selected value", async () => {
    render(<RHFForm />);
    const user = userEvent.setup();
    const input = screen.getByRole("textbox", { name: /^language$/ });

    await typeAndOpen(user, input, "wi");
    await user.keyboard("{ArrowDown}{Enter}");

    expect(input).toHaveValue("Swift");
  });

  it("required shows error; selecting clears it", async () => {
    render(<RHFForm required />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByTestId("error")).toHaveTextContent("Required");

    const input = screen.getByRole("textbox", { name: /^language$/ });
    await typeAndOpen(user, input, "wi");
    await user.keyboard("{ArrowDown}{Enter}");

    expect(screen.getByTestId("error")).toHaveTextContent("");
    expect(input).toHaveAttribute("aria-invalid", "false");
  });

  it("reset returns to default value", async () => {
    render(<RHFForm defaultLanguage="Python" />);
    const user = userEvent.setup();
    const input = screen.getByRole("textbox", { name: /^language$/ });

    expect(input).toHaveValue("Python");

    await user.clear(input);
    await typeAndOpen(user, input, "wi");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(input).toHaveValue("Swift");

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(input).toHaveValue("Python");
  });
});
