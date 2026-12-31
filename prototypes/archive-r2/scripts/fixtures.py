"""Write data/archive.json and data/accounts.json: an invented library, 1971 to 1979.

Everything here is synthetic. No real place, person, institution, currency or event is described.
Run: python scripts/fixtures.py [--check]
"""
import calendar, json, random, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NOTE = "Synthetic. Every place, person, date, sum and document is invented to test the design."

SERIES = [
    ("Governance", ["Trustees' minutes", "Rules", "Appointments", "Annual reports", "Public notices"]),
    ("Buildings", ["Reading room", "Annexe", "Map cabinet", "Repairs"]),
    ("Collections", ["Catalogue", "Gifts", "Transfers", "Conservation", "Loans out"]),
    ("Readers", ["Tickets", "Letters from readers", "Opening hours", "Events"]),
    ("Accounts", ["Day book", "Annual statements", "Purchases", "Exchange and prices", "Audit"]),
    ("Pictures", ["Staff", "Interiors", "Undated prints", "Posters"]),
]
# Folders with no document: one was opened and is empty, one has not been opened yet.
EMPTY = {"1/3": "none-recorded", "6/4": "not-reviewed"}

# folder | when | kind | standing | title | by | what it says
DOCS = """
1/1|1971-02-09|Minutes|supported|The trustees agree to open a reading room|Trustees' secretary|Seven trustees vote to turn the old schoolroom into a public reading room. The vote is seven to none.
1/1|1973-11-06|Minutes|supported|The trustees vote to rent the annexe|Trustees' secretary|The trustees agree to rent the building behind the chapel as an annexe, at first for three years.
1/1|1974-03-11|Minutes|unverified|The trustees agree to longer opening hours|Unsigned|A single unsigned sheet says the library will open until eight on Thursdays. No signed copy has been found.
1/1|1977-06-14|Minutes|partial|The trustees discuss selling the piano|Trustees' secretary|The first page records the discussion. The second page, where a vote would be, is missing.
1/2|1971-05|Printed rules|supported|Rules for the reading room|Northmoor Library|Eleven rules for readers. Ink must be kept on the long table and coats left at the door.
1/2|1975-01-20|Printed rules|supported|Revised rules, with ballpoint pens allowed|Northmoor Library|The rule about ink is dropped. Rule nine, on children, is reworded.
1/4|1972|Report|supported|First annual report|Librarian|A short report on the first full year: visits, purchases, and a leaking roof.
1/4|1975|Report|partial|Annual report, with two pages missing|Librarian|The report covers visits and gifts. The pages on money are missing from every known copy.
1/5|1974-03-04|Notice|supported|The reading room reopens on 4 March|Northmoor Library|A printed notice says the reading room will reopen after two weeks of painting.
1/5|1978-09-01|Notice|supported|The library will close for stocktaking|Northmoor Library|The library closes for five days so that every shelf can be counted.
2/1|1971-08|Plan|supported|Plan of the reading room|County surveyor|A measured plan with four windows, two doors and the long table.
2/1|1974-02-18|Letter|supported|Painting to begin on Monday|J. Arkwell, decorator|The decorator confirms a start date and asks for the shelves to be covered.
2/2|1974-03-05|Letter|disputed|Fifty-five boxes were moved to the annexe|Annexe keeper|The keeper writes that fifty-five boxes arrived. The library's own register counts eighteen.
2/2|1976|Inventory|partial|List of furniture in the annexe|Annexe keeper|A handwritten list of chairs, tables and lamps. Water has damaged the last third.
2/3|1974-03-18|Notice|supported|The map cabinet is closed for repair|Northmoor Library|Two drawers will not open. Maps can be asked for at the desk.
2/3|1974-07-02|Invoice|supported|Repair of the map cabinet|Harl and Daughter, joiners|New runners for two drawers, with labour, at 46 terns.
2/4|1972-10|Letter|supported|The roof leaks above the east window|Librarian|The librarian asks the trustees to repair the roof before winter.
2/4|1977-01/1977-04|Work log|partial|Repairs to the east staircase|J. Arkwell, decorator|A log of small jobs. The entries give weeks but not days, and one week is blank.
3/1|1973-04|Catalogue|supported|The first printed catalogue|Cataloguing office|A list of 2,140 titles, by author.
3/1|1974-03-09|Ledger|partial|The spring catalogue covers every shelf|Cataloguing office|The ledger claims a complete count. Shelves 14 to 17 have no entries.
3/1|1974-05-20|Letter|disputed|The index was finished before the move|Former indexer|The indexer says the index was complete by February. The day book pays for index work until May.
3/2|1974-04-15|Letter|partial|The gift included the donor's diaries|Donor's family|The family remembers three diaries. The receipt lists books only.
3/2|1978-02-27|Receipt|supported|Receipt for forty books on gardens|Northmoor Library|Forty books, listed by title, given by a reader who asked not to be named.
3/3|1974-03-04/1974-03-08|Register|supported|Transfer register, first week of March|Cataloguing office|The register counts eighteen boxes sent to the annexe, each with a number and a signature.
3/3|1979-05-03|Register|supported|The boxes come back from the annexe|Cataloguing office|Eighteen boxes are returned. Their numbers match the register of 1974.
3/4|1974-04-06|Report|supported|No volumes damaged in April|Conservation desk|The desk checked the returned books and reports none damaged. This is a counted zero.
3/4|1976-11|Report|partial|Water damage in the annexe|Conservation desk|The report lists damp shelves but does not say how many books were on them.
3/5|1975-09-12|Letter|supported|Twelve maps lent to the museum at Fenwick|Museum at Fenwick|The museum thanks the library for twelve maps, lent for one winter.
3/5|1976-03|Letter|unverified|The maps were returned in spring|Caption on a folder|A pencil note says the maps came back. No receipt has been found.
4/1|1971-09|Ledger|supported|The first book of readers' tickets|Front desk|Tickets one to three hundred and twelve, with names left out of this copy.
4/1|1974-05-13|Notice|supported|Tickets are renewed for one year|Northmoor Library|Every ticket is extended without charge until May 1975.
4/2|1972-06-21|Letter|supported|A reader asks for more light|A reader|The reader asks for a second lamp on the long table.
4/2|1974-06-10|Letter|supported|Thanks for the longer Thursdays|A reader|A reader thanks the library for opening late. This suggests that the hours did change.
4/2|1977|Letter|not-reviewed|Letters about the reading room clock|Several readers|A bundle of letters. It has been counted but not yet read.
4/3|1972-01-03|Notice|supported|Winter opening hours|Northmoor Library|Ten until five, and closed on Mondays.
4/3|1974-04-01|Notice|disputed|Summer opening hours|Northmoor Library|One printing says Thursdays until eight. Another, with the same date, says until six.
4/4|1973-12-14|Programme|supported|An evening of songs and readings|Friends of the library|A folded programme with nine items.
5/1|1971/1973|Day book|supported|Day book, volume one|Treasurer|Every payment and receipt from the opening to the end of 1973.
5/1|1974/1976|Day book|partial|Day book, volume two|Treasurer|Four months of 1976 are missing. The pages were cut out before the book arrived.
5/2|1974-12-31|Statement|supported|Statement of income and spending, 1974|Treasurer|The library took in slightly more than it spent.
5/2|1977-12-31|Statement|disputed|Statement of income and spending, 1977|Treasurer|The first printing and the audited copy give different income for the year.
5/3|1973-05-17|Invoice|supported|Six reading lamps|Tolland Electrical|Six lamps at 14 terns each, delivered to the reading room.
5/4|1976-09|Letter|supported|Paper costs twice what it did|Treasurer|The treasurer tells the trustees that imported paper has doubled in price in three years.
5/5|1978-03-22|Report|supported|Auditor's report on 1977|Auditor|The auditor corrects one figure and signs the accounts.
6/1|1974-06-03|Photograph|unverified|Staff on the library steps|Caption on the back|Nine people on the steps. The names on the back are in a later hand.
6/2|1971/1974|Photograph|partial|The long table by the east window|Photographer not recorded|The lamp in the picture was bought in 1973, so the print is probably later than that.
6/3|undated|Photograph|not-reviewed|View of a staircase|Photographer not recorded|A small print. The staircase has not been identified.
6/3|undated|Photograph|unverified|A crowd outside a door|Photographer not recorded|The envelope says "library". The door does not match either building.
""".strip().splitlines()

HOLDERS = ["the front desk", "the trustees' chest", "the annexe", "the treasurer's cupboard", "a private house in Northmoor"]
FORMS = {"Letter": "Handwritten letter, one sheet", "Minutes": "Typed sheet", "Notice": "Printed notice", "Ledger": "Bound ledger",
         "Photograph": "Photographic print", "Invoice": "Printed form, filled in by hand", "Report": "Typed report", "Register": "Bound register",
         "Day book": "Bound account book", "Statement": "Printed statement", "Catalogue": "Printed book"}

# Text marks: [[lost:three words]] unreadable, [[read:eighteen]] uncertain reading, {n} note anchor, "# " heading.
LONG = {
    "Fifty-five boxes were moved to the annexe": dict(
        body=["# The letter", "To the Librarian. The carrier came on Tuesday morning and again after dinner, and by dark the whole of the front room was full.{1}",
              "I count fifty-five boxes, large and small, and have put my name to that number in my own book. [[lost:about four words]] the floor will bear it, though I would not ask it to bear more.",
              "# What was in them", "Your man says that they are the county papers and the old catalogue. I have not opened any. Eleven have no label at all, and two are plainly hat boxes, so that I wonder whether [[read:every]] box in the room is yours.{2}",
              "# A request", "Please send a list with the numbers on it. If I am to answer for these boxes I should like to know which they are, and when they are to be taken away again.{3}",
              "The key is with me and nobody else has it."],
        notes=["The letter is dated 5 March 1974, a Tuesday. The register shows deliveries from 4 to 8 March.",
               "The keeper raises the doubt first: some of the boxes may have been in the annexe already.",
               "No list has been found. The boxes that came back in 1979 were numbered 1 to 18."],
        other=("How many boxes were moved?", "I count fifty-five boxes, large and small.", "Annexe keeper, letter, 5 March 1974",
               "Eighteen boxes, each numbered and signed for.", "Transfer register, 4 to 8 March 1974", "3/3/01",
               "The two records do not agree, and neither is preferred here. The keeper may have counted boxes that were already in the room. The register may have left some out.")),
    "Summer opening hours": dict(
        body=["# The notice", "From the first of April the library will be open from ten until five, Tuesday to Saturday, and on Thursdays until [[read:eight]].{1}",
              "Readers are asked to hand in books a quarter of an hour before closing.", "# The foot of the sheet", "By order of the trustees. Printed at [[lost:one word]] Street.{2}"],
        notes=["This copy says eight. The copy in the trustees' chest says six. The rest of the sheet is the same.", "The printer's name is torn off both copies."],
        other=("When did the library close on Thursdays?", "On Thursdays until eight.", "Notice, front desk copy", "On Thursdays until six.",
               "Notice, trustees' chest copy", None, "Two printings carry the same date. A reader's letter of June 1974 thanks the library for late Thursdays, which favours eight but does not settle it.")),
    "The index was finished before the move": dict(
        body=["# The letter", "I finished the index in February, some days before the boxes went, and I would like that written down.{1}", "What I did afterwards was a fair copy and nothing more.{2}"],
        notes=["The boxes went to the annexe from 4 March 1974.", "The day book calls the payments of April and May “index work”, without saying which."],
        other=("Was the index complete by February 1974?", "I finished the index in February.", "Former indexer, letter, 20 May 1974",
               "Paid for index work: 2 April, 30 April, 14 May.", "Day book, volume two", "5/1/02", "Both can be true if the later work was a fair copy. Nothing in the record settles it.")),
    "Statement of income and spending, 1977": dict(
        body=["# Income", "Grants, gifts and fines for the year came to [[read:4,310]] terns.{1}", "# Spending", "Wages, books, paper and repairs came to 4,520 terns.{2}"],
        notes=["The audited copy of March 1978 gives 4,130. Two digits appear to have changed places.", "Both copies give the same figure for spending."],
        other=("What was the library's income in 1977?", "4,310 terns.", "First printing, December 1977", "4,130 terns.", "Auditor's report, 22 March 1978", "5/5/01",
               "The auditor corrected the figure and signed it. The charts here show both and use the audited one for the balance.")),
}


def span(when):
    """Return (first day, last day, precision, wording) for a date as the archive records it."""
    if when == "undated":
        return None, None, "undated", "No date"
    def ends(part):
        bits = [int(x) for x in part.split("-")]
        if len(bits) == 1: return f"{bits[0]}-01-01", f"{bits[0]}-12-31"
        if len(bits) == 2: return f"{part}-01", f"{part}-{calendar.monthrange(*bits)[1]:02d}"
        return part, part
    def words(part):
        bits = part.split("-")
        name = [calendar.month_name[int(b)] for b in bits[1:2]]
        return " ".join(([str(int(bits[2]))] if len(bits) == 3 else []) + name + [bits[0]])
    if "/" in when:
        a, b = when.split("/")
        return ends(a)[0], ends(b)[1], "range", f"{words(a)} to {words(b)}"
    a, b = ends(when)
    return a, b, {1: "year", 2: "month", 3: "day"}[when.count("-") + 1], words(when)


def archive():
    rng, seen, docs = random.Random(1974), {}, []
    for line in DOCS:
        folder, when, kind, state, title, by, says = line.split("|")
        seen[folder] = seen.get(folder, 0) + 1
        a, b, precision, wording = span(when)
        form = FORMS.get(kind, "Printed sheet")
        holder = rng.choice(HOLDERS)
        rich = LONG.get(title)
        body = rich["body"] if rich else [says]
        copies = ["Original"] + (["Carbon copy"] if kind in ("Letter", "Minutes", "Report") and rng.random() < .5 else []) + (["Second printing"] if kind in ("Notice", "Statement") and state == "disputed" else [])
        docs.append(dict(
            id=f"{folder}/{seen[folder]:02d}", series=int(folder[0]), folder=folder, kind=kind, state=state, title=title, by=by, says=says,
            first=a, last=b, precision=precision, when=wording, form=form, copies=copies,
            full=bool(rich), body=body, notes=rich["notes"] if rich else [],
            other=dict(zip(("question", "a", "a_by", "b", "b_by", "b_id", "finding"), rich["other"])) if rich else None,
            custody=[["Made", wording if precision != "undated" else "Date not known", by],
                     ["Kept", "Until 1980", holder[0].upper() + holder[1:]],
                     ["Copied", f"{rng.randint(1, 28)} {calendar.month_name[rng.randint(1, 12)]} 1981", "County copying room"],
                     ["Checked", "Not yet" if state == "not-reviewed" else "1982", "No one has read it" if state == "not-reviewed" else "Read against the " + copies[-1].lower()]]))
    return dict(note=NOTE, name="Northmoor Library", years=[1971, 1979],
                series=[dict(id=i + 1, name=n, folders=[dict(id=f"{i+1}/{j+1}", name=f, count=seen.get(f"{i+1}/{j+1}", 0), empty=EMPTY.get(f"{i+1}/{j+1}")) for j, f in enumerate(fs)]) for i, (n, fs) in enumerate(SERIES)],
                documents=docs)


def accounts():
    rng, rate, months = random.Random(46), 2.0, []
    drift = {1971: .002, 1972: .004, 1973: .012, 1974: .018, 1975: .02, 1976: .026, 1977: .012, 1978: .003, 1979: -.004}
    for year in range(1971, 1980):
        for month in range(1, 13):
            start = rate
            rate = rate * (1 + drift[year] + rng.uniform(-.017, .017))
            low, high = min(start, rate) * (1 - rng.uniform(.002, .014)), max(start, rate) * (1 + rng.uniform(.002, .016))
            row = dict(month=f"{year}-{month:02d}", low=round(low, 2), high=round(high, 2), close=round(rate, 2))
            if year == 1976 and 5 <= month <= 8:
                row = dict(month=row["month"], low=None, high=None, close=None)
            months.append(row)
    rises = {1972: 4, 1973: 7, 1974: 11, 1975: 13, 1976: 18, 1977: 12, 1978: 6, 1979: 5}
    level, prices = 100.0, [dict(year=1971, rise=None, index=100.0, buys=100.0)]
    for year, rise in rises.items():
        level *= 1 + rise / 100
        prices.append(dict(year=year, rise=rise, index=round(level, 1), buys=round(10000 / level, 1)))
    income = [2100, 2480, 2760, 3190, 3420, 3650, 4130, 4710, 5020]
    spent = [1960, 2310, 2840, 3105, 3560, 3980, 4520, 4640, 4890]
    years = [dict(year=1971 + i, income=a, spent=b, state="supported", first=None) for i, (a, b) in enumerate(zip(income, spent))]
    years[4].update(state="partial"); years[6].update(state="disputed", first=4310); years[8].update(state="unverified")
    return dict(note=NOTE, unit="tern", foreign="port mark", exchange=months, prices=prices, years=years,
                sources=dict(exchange="Bank slips kept with the day book, folder 5/4", prices="Treasurer's price list, folder 5/4", years="Annual statements, folder 5/2, and the audit, folder 5/5"))


def main():
    stale = []
    for name, data in (("archive", archive()), ("accounts", accounts())):
        path, text = ROOT / "data" / f"{name}.json", json.dumps(data, ensure_ascii=False, indent=1).replace("'", "’") + "\n"
        if "--check" in sys.argv:
            if not path.exists() or path.read_text("utf-8") != text: stale.append(name)
        else:
            path.write_text(text, "utf-8", newline="\n")
    if stale: sys.exit(f"out of date: {stale}")
    print("fixtures ok")


if __name__ == "__main__":
    main()
