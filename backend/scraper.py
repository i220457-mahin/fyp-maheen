import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import pandas as pd
import time
import random
from urllib.parse import quote
import tkinter as tk
from tkinter import messagebox

SEARCH_QUERY = "jobs"
TARGET_JOBS = 22
MAX_PAGES = 15
OUTPUT_CSV = "upwork_jobs67.csv"


def human_sleep(min_s=2, max_s=5):
    time.sleep(random.uniform(min_s, max_s))


def slow_scroll(driver, rounds=3, pause_time=1.5):
    last_height = driver.execute_script("return document.body.scrollHeight")
    for _ in range(rounds):
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        human_sleep(pause_time, pause_time + 1.5)
        new_height = driver.execute_script("return document.body.scrollHeight")
        if new_height == last_height:
            break
        last_height = new_height


def wait_for_job_cards(driver, timeout=20):
    return WebDriverWait(driver, timeout).until(
        EC.presence_of_all_elements_located(
            (By.CSS_SELECTOR, "article.job-tile, section article")
        )
    )


def safe_text(elem, selector, by=By.CSS_SELECTOR, default="N/A"):
    try:
        return elem.find_element(by, selector).text.strip()
    except Exception:
        return default


def extract_jobs_from_current_page(driver, search_query, remaining_jobs):
    jobs_data = []

    try:
        wait_for_job_cards(driver, timeout=20)
        human_sleep(2, 4)
    except Exception as e:
        print(f"Job cards did not load on this page: {e}")
        return jobs_data

    job_cards = driver.find_elements(By.CSS_SELECTOR, "article.job-tile")
    if not job_cards:
        job_cards = driver.find_elements(By.CSS_SELECTOR, "section article")

    print(f"Found {len(job_cards)} job cards on this page.")

    for job in job_cards:
        if len(jobs_data) >= remaining_jobs:
            break

        try:
            title_elem = None
            for selector in [
                "h2.job-tile-title a",
                "h2 a",
                "a[data-test='job-tile-title-link']",
                "a[href*='/jobs/']",
            ]:
                found = job.find_elements(By.CSS_SELECTOR, selector)
                if found:
                    title_elem = found[0]
                    break

            if title_elem:
                title = title_elem.text.strip() or "N/A"
                job_link = title_elem.get_attribute("href") or "N/A"
            else:
                title, job_link = "N/A", "N/A"

            tags = "N/A"
            try:
                tag_selectors = [
                    "div.air3-token-container button",
                    "[data-test='TokenClamp'] button",
                    "button.air3-token",
                ]
                tag_texts = []
                for sel in tag_selectors:
                    tags_elements = job.find_elements(By.CSS_SELECTOR, sel)
                    if tags_elements:
                        tag_texts = [t.text.strip() for t in tags_elements if t.text.strip()]
                        if tag_texts:
                            break
                if tag_texts:
                    tags = ", ".join(tag_texts)
            except Exception:
                pass

            spent = "N/A"
            payment = "N/A"
            payment_verified = "N/A"
            description = "N/A"

            for sel in [
                "p.mb-0.text-body-sm",
                "[data-test='job-description-text']",
                "div[data-test='UpCLineClamp JobDescription']",
                "p",
            ]:
                txt = safe_text(job, sel)
                if txt != "N/A":
                    description = txt
                    break

            try:
                meta_items = job.find_elements(By.CSS_SELECTOR, "li")
                meta_texts = [m.text.strip() for m in meta_items if m.text.strip()]

                for t in meta_texts:
                    low = t.lower()
                    if payment == "N/A" and ("fixed-price" in low or "/hr" in low or "hourly" in low):
                        payment = t
                    if spent == "N/A" and ("spent" in low):
                        spent = t
                    if payment_verified == "N/A" and (
                        "payment verified" in low or "payment unverified" in low
                    ):
                        payment_verified = t
            except Exception:
                pass

            print(f"Search Query: {search_query}")
            print(f"Title: {title}")
            print(f"Link: {job_link}")
            print(f"Tags: {tags}")
            print(f"Client Spent: {spent}")
            print(f"Payment Info: {payment}")
            print(f"Payment Verified/Unverified: {payment_verified}")
            print(f"Description: {description[:100]}...\n")

            jobs_data.append({
                "Search Query": search_query,
                "Title": title,
                "Job Link": job_link,
                "Tags": tags,
                "Client Spent": spent,
                "Payment Info": payment,
                "Payment Verified/Unverified": payment_verified,
                "Description": description,
            })

            human_sleep(0.8, 1.5)

        except Exception as e:
            print(f"Skipping one job card due to error: {e}")

    return jobs_data


def build_search_url(search_query, page=1):
    encoded_q = quote(search_query)
    return f"https://www.upwork.com/nx/jobs/search/?q={encoded_q}&sort=recency&page={page}"


def main():
    options = uc.ChromeOptions()
    options.add_argument("--start-maximized")

    driver = uc.Chrome(options=options)
    all_jobs = []
    seen_links = set()

    try:
        print("Browser opened.")
        
        # TKINTER POPUP implementation instead of blocking terminal input
        print("Waiting for user to manually login via UI popup...")
        root = tk.Tk()
        root.attributes('-topmost', True) # Keep on top so user sees it
        root.withdraw() # Hide the main root window
        messagebox.showinfo("Upwork Scraper", "Chrome has been opened! Please manually log in to Upwork if required. Once you are successfully logged in (or if you are already logged in), click 'OK' here to continue scraping.", parent=root)
        root.destroy()
        print("User clicked OK. Resuming script...")

        page = 1

        while len(all_jobs) < TARGET_JOBS and page <= MAX_PAGES:
            url = build_search_url(SEARCH_QUERY, page)
            print(f"\nOpening page {page}: {url}")
            driver.get(url)

            human_sleep(4, 7)
            slow_scroll(driver)

            remaining_jobs = TARGET_JOBS - len(all_jobs)
            page_jobs = extract_jobs_from_current_page(driver, SEARCH_QUERY, remaining_jobs)

            if not page_jobs:
                print("No jobs found on this page. Stopping.")
                break

            new_jobs_added = 0
            for job in page_jobs:
                link = job.get("Job Link", "N/A")
                if link != "N/A" and link in seen_links:
                    continue

                if link != "N/A":
                    seen_links.add(link)

                all_jobs.append(job)
                new_jobs_added += 1

                if len(all_jobs) >= TARGET_JOBS:
                    break

            print(f"New unique jobs added from page {page}: {new_jobs_added}")
            print(f"Total unique jobs collected so far: {len(all_jobs)}")

            if new_jobs_added == 0:
                print("No new unique jobs found on this page. Stopping.")
                break

            page += 1

        df = pd.DataFrame(all_jobs)

        if df.empty:
            print("No job data extracted.")
        else:
            df = df.drop_duplicates(subset=["Job Link"]).head(TARGET_JOBS)
            df.to_csv(OUTPUT_CSV, index=False, encoding="utf-8-sig")
            print(f"Data saved to '{OUTPUT_CSV}' with {len(df)} jobs.")

    finally:
        driver.quit()
        print("Browser closed.")


if __name__ == "__main__":
    main()
