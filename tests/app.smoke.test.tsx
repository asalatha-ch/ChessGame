import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App";

describe("app smoke", () => {
  it("renders board and supports first legal move", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Local Chess" })).toBeInTheDocument();

    const e2 = screen.getByRole("button", { name: "Square e2" });
    const e4 = screen.getByRole("button", { name: "Square e4" });

    await user.click(e2);
    await user.click(e4);

    expect(screen.getByText("e4")).toBeInTheDocument();
  });
});
