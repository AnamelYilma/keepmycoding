# Task format: old vs new (sample tasks)

Hand-written samples following the new `src/lib/prompts/master-prompt.ts` TASK format. Old samples follow the previous format.

## Sample 1: Go checkout discount, level 3

### Old

```
ACTION:
BUILD

GOAL:
Implement ApplyDiscount and CalculateTotal for the checkout service.

CURRENT VS EXPECTED BEHAVIOR:
- Current: Both functions return 0.
- Expected: Totals are summed in cents and a percent discount is applied.

IF STUCK: LEARN THESE TOPICS & SYNTAX:
- Concept: Integer money math (Search: "why store money in cents")
- Syntax: Go multiple return values and errors (Search: "golang return error")

PRACTICAL TIPS & WATCHOUTS:
- Tip: Reject negative quantities.

WHERE TO WORK:
- Edit: src/solution.go (ApplyDiscount, CalculateTotal)

HOW TO APPROACH THIS:
1. Loop over items.
2. Apply the discount.
3. Return errors.

EDGE CASES TO WATCH:
- Negative quantity, discount over 100.
```

### New

```
ACTION:
BUILD

REAL-LIFE STORY:
- This code runs at the checkout of an online shoe shop.
- When a customer clicks "Pay", the shop adds up the cart and takes off any coupon.
- cart = the list of items the customer wants to buy.
- discount = money taken off the price.
- cents = the price times 100, so 12.50 dollars is 1250 cents.

GOAL:
- Add up the cart in cents and take off a percent discount.

CURRENT VS EXPECTED BEHAVIOR:
- Current: CalculateTotal and ApplyDiscount always return 0.
- Expected: They return the right total, or an error for bad input.

LEARN FIRST:
- Returning an error in Go = a function gives back two values: the result and an error (nil means no error).
    package main
    import ("errors"; "fmt")
    func Half(n int) (int, error) {
        if n < 0 { return 0, errors.New("negative") }
        return n / 2, nil
    }
    func main() {
        v, err := Half(10)
        fmt.Println(v, err) // prints: 5 <nil>
        _, err = Half(-1)
        fmt.Println(err) // prints: negative
    }

BUSINESS LOGIC:
- Quantity must be 1 or more. Quantity -5 would mean the shop pays the customer, so reject it.
- Discount is 0 to 100 percent. More than 100 would make the price negative, so reject it.
- Use whole cents, not float. Floats lose tiny bits of money, and the books stop matching.

WHERE TO WORK:
- Edit: src/solution.go (CalculateTotal, ApplyDiscount)
- Reference: src/types.go (Item has PriceCents and Qty)

HOW TO APPROACH THIS:
1. Check the input first: bad quantity or bad percent gives an error right away.
2. Do the math: price times quantity, added for each item.
3. Call the discount rule on the total.
4. Return a clean total, or a clear error.

EDGE CASES TO WATCH:
- ApplyDiscount(1000, 0) -> 1000, nil (no discount)
- ApplyDiscount(1000, 100) -> 0, nil (free)
- ApplyDiscount(1000, 101) -> 0, error
- CalculateTotal([{1250, 2}]) -> 2500, nil
- CalculateTotal([{1250, -5}]) -> 0, error

FINISH CHECKLIST:
- CalculateTotal(items) returns the sum in cents, or an error (tests 1 to 3)
- ApplyDiscount(totalCents, percent) returns the new total, or an error (tests 4 to 6)

HINTS:
- Hint 1, a small nudge: look at the Half example. Your functions also return two values.
- Hint 2, a bigger push: check every quantity before you add anything.
- Hint 3, the shape: if bad input, return 0 and an error; otherwise loop, add, return total and nil.
```

## Sample 2: TypeScript cart item count, level 1

### Old

```
GOAL:
Implement countItems to sum item quantities.

IF STUCK: LEARN THESE TOPICS & SYNTAX:
- Concept: Array reduce (Search: "javascript reduce sum")

HOW TO APPROACH THIS:
1. Iterate the array.
2. Sum quantities.
```

### New

```
ACTION:
BUILD

REAL-LIFE STORY:
- A small grocery app shows "3 items" next to the cart icon.
- quantity = how many of one product the customer picked.

GOAL:
- Return how many items are in the cart in total.

CURRENT VS EXPECTED BEHAVIOR:
- Current: countItems always returns 0.
- Expected: It returns the sum of all quantities.

LEARN FIRST:
- for...of loop = visit each value in a list, one by one.
    const ages = [3, 4];
    let sum = 0;
    for (const a of ages) { sum += a; }
    console.log(sum); // prints: 7

BUSINESS LOGIC:
- An empty cart shows 0, so the icon never shows a wrong number.

WHERE TO WORK:
- Edit: src/solution.ts (countItems)

HOW TO APPROACH THIS:
1. Start a counter at 0.
2. Add each quantity.
3. Return the counter.

EDGE CASES TO WATCH:
- countItems([]) -> 0
- countItems([{qty: 2}, {qty: 1}]) -> 3

FINISH CHECKLIST:
- countItems(items) returns the total quantity (tests 1 to 3)

HINTS:
- Hint 1, a small nudge: look at the ages example.
- Hint 2, a bigger push: add item.qty, not the item itself.
- Hint 3, the shape: counter, loop, add, return.
```

## Sample 3: Python bank transfer, level 7 (advanced, lighter form)

### Old

```
OBJECTIVE & ARCHITECTURAL CONTEXT:
Implement an idempotent transfer service with balance invariants.

IF STUCK: LEARN THESE TOPICS & SYNTAX:
- Concept: Idempotency keys (Search: "idempotency key payments")

FAILURE MODES & SYSTEM INVARIANTS:
Total money must be conserved.
```

### New

```
ACTION:
BUILD

REAL-LIFE STORY:
- A bank app moves money between two accounts when a user taps "Send".
- Phones on bad networks often send the same request twice.
- idempotency key = a unique id per request, so a repeated request does nothing new.
- balance = money in the account now.

OBJECTIVE & ARCHITECTURAL CONTEXT:
- Build the transfer service layer that keeps balances correct, even with repeated requests.

CURRENT VS EXPECTED BEHAVIOR:
- Current: Every call moves money again, even with the same key.
- Expected: A repeated key returns the first result and moves nothing.

LEARN FIRST:
- dict as a memory = save a result by key, look it up before doing work again.
    seen = {}
    def square(n):
        if n in seen: return seen[n]
        seen[n] = n * n
        return seen[n]
    print(square(4), len(seen))  # prints: 16 1

BUSINESS LOGIC:
- Never go below 0. The bank would lend money nobody approved.
- Same key twice moves money once. Otherwise a network retry charges the user twice.

TARGET BOUNDARY:
- Editable: src/solution.py (transfer, get_balance, record_result, validate_request)
- System Contracts: src/types.py (Account, TransferResult)

FAILURE MODES & SYSTEM INVARIANTS:
- Total money in all accounts stays the same after any transfer.

HOW TO APPROACH THIS:
1. Validate the request.
2. Check the key memory.
3. Check the balance, then move money.
4. Save and return the result.

EDGE CASES & CONSTRAINTS:
- transfer(k1, A, B, 50) twice -> same result, A loses 50 once
- transfer(k2, A, B, 0) -> error invalid_amount
- transfer(k3, A, A, 10) -> error same_account

FINISH CHECKLIST:
- validate_request(req) (tests 1 to 2)
- transfer(req) (tests 3 to 6)
- record_result(key, result) (test 3)
- get_balance(account_id) (tests 4 to 6)

HINTS:
- Hint 1, a small nudge: look up the key before anything else.
- Hint 2, a bigger push: save the result only after the money moved.
- Hint 3, the shape: validate, lookup, check, move, save, return.
```

## UI render check

The three new samples were run through `parseTaskSections` in `src/components/workspace/TaskGuidePane.tsx`. Each header became exactly one section. Hint and checklist lines stayed inside their section because they start with "- ". Example code lines are indented 4 spaces, so they never become section headers. Every section contains a bullet, so the pane renders it line by line; code indentation is trimmed in the pane but each code line stays on its own row.

## Real AI output (Sonnet, Python level 1, Fix Bug)

Generated from the new master prompt with no edits. Parsed by `parseTaskSections`: all 11 sections found, both LEARN FIRST examples render as code blocks.

```text
---TASK---
ACTION:
FIX BUG

REAL-LIFE STORY:
- A web API for a bank app gets a request from a phone. The phone sends a header called Authorization. The header holds a login token.
- The server must read the token from that header. If the header is wrong, the server must say "not allowed", not crash.
- header = a line of extra information sent with a web request
- token = a secret text that proves who the user is
- Bearer = a word at the start of the header that says "the next text is a token"

GOAL:
- Fix get_bearer_token so it returns the token from a good header.
- For any bad header, it must return None and never crash.

CURRENT VS EXPECTED BEHAVIOR:
- Current: The function cuts the text at the first space and takes the second piece. It crashes on a missing header. It crashes on the text "Bearer". It also accepts "Basic abc123", which is not a Bearer header. It returns an empty text for "Bearer ".
- Expected: A good header like "Bearer abc123" gives "abc123". Every other input gives None.

LEARN FIRST:
- split() with no argument = cuts text at any amount of spaces and throws away empty pieces.
    line = "  apple   pie  "
    parts = line.split()
    print(parts)
    print(len(parts))
    # prints: ['apple', 'pie']
    # prints: 2
- Guard clause = check the bad input first and return early, so the rest of the code can trust the input.
    def shout(text):
        if not isinstance(text, str):
            return ""
        return text.upper() + "!"

    print(shout("hi"))
    print(shout(None))
    # prints: HI!
    # prints: (an empty line)

BUSINESS LOGIC:
- The header must be text. None or a number would crash the code, and a crash can show an error page to an attacker. Return None.
- The first word must be Bearer. Other kinds, like Basic, carry a password, not a token, so they must not be accepted here.
- Bearer can be written in any letter case. Web rules say the word is not case sensitive, so "bearer abc" is valid.
- There must be exactly two words: Bearer and the token. A third word means the header is broken, so reject it.
- The token must not be empty. An empty token would look like a login that has no proof.

WHERE TO WORK:
- Edit: src/auth_header.py, function get_bearer_token
- Reference: none, this is a single file challenge

HOW TO APPROACH THIS:
1. Check the type of the input first. Stop early if it is not text.
2. Cut the text into words.
3. Check the number of words and the first word.
4. Return the token, or None for anything else.

EDGE CASES TO WATCH:
- get_bearer_token("Bearer abc123") -> "abc123" (good header)
- get_bearer_token("bearer abc123") -> "abc123" (small letters are fine)
- get_bearer_token("Bearer") -> None (no token)
- get_bearer_token("Bearer ") -> None (token is empty)
- get_bearer_token("Basic abc123") -> None (wrong kind)
- get_bearer_token("Bearer a b") -> None (too many words)
- get_bearer_token("") -> None (empty header)
- get_bearer_token(None) -> None (header missing)

FINISH CHECKLIST:
- get_bearer_token(header) returns the token text for a good header (test 1)
- get_bearer_token(header) returns None for missing or non-text headers, or a missing token (test 2)
- get_bearer_token(header) returns None for a wrong word or too many words (test 3)

HINTS:
- Hint 1, a small nudge: Run the function in your head with None and with "Bearer". Which line fails first?
- Hint 2, a bigger push: You need to check three things: the input is text, there are exactly two words, and the first word is Bearer in any letter case.
- Hint 3, the shape of the code: first an if for the type, then cut the text into words, then one if for the word count and the first word, then return the token.

```
