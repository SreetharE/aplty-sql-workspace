const schema=`CREATE TABLE departments(dept_id INTEGER PRIMARY KEY, department TEXT);
INSERT INTO departments VALUES(1,'AIML'),(2,'CSE'),(3,'ECE'),(4,'IT');
CREATE TABLE students(id INTEGER PRIMARY KEY,name TEXT,city TEXT,score INTEGER,dept_id INTEGER, mentor_id INTEGER);
INSERT INTO students VALUES(1,'Anu','Erode',92,1,NULL),(2,'Bala','Chennai',74,2,1),(3,'Devi','Erode',86,1,1),(4,'Hari','Salem',74,3,2),(5,'Isha','Chennai',95,2,NULL),(6,'Kavi','Salem',68,1,3),(7,'Ravi','Erode',81,3,5),(8,'Meena','Chennai',86,2,5);
CREATE TABLE offers(offer_id INTEGER PRIMARY KEY,student_id INTEGER,company TEXT,lpa INTEGER);
INSERT INTO offers VALUES(1,1,'Nova',10),(2,1,'Pixel',12),(3,3,'Nova',8),(4,5,'Orbit',14),(5,7,'Pixel',7),(6,8,'Orbit',8);`
const extra=`INSERT INTO students VALUES(9,'Aadi','Salem',95,3,2),(10,'Uma','Erode',64,2,NULL),(11,'Nila','Chennai',79,1,5);
INSERT INTO offers VALUES(7,9,'Nova',14),(8,2,'Pixel',6),(9,5,'Nova',14);`
const variants=[[70,'Erode',1,2,7,'city','Nova'],[80,'Chennai',2,3,8,'dept_id','Pixel'],[85,'Salem',3,4,10,'score','Orbit']]
const bank=`SELECT basics|▤|0|SELECT name, score FROM students|FROM picks the table. SELECT keeps only the columns you ask for, in that order.|Table-la thevaiyaana columns mattum select pannunga.|Avoid SELECT * when you need only a few fields.
List name and @f for every student.|SELECT name, @f FROM students|Keep both columns even when values repeat.
List distinct @f values among students.|SELECT DISTINCT @f FROM students|DISTINCT removes duplicate output rows.
Return student id and the number of marks above @s for every student, including negative differences.|SELECT id, score - @s AS difference FROM students|Subtract the target from each score. AS labels the result.

WHERE filters|≡|0|SELECT name FROM students WHERE score >= 75|WHERE tests each row before it reaches the result. Only true conditions pass.|Condition true aana rows mattum varum.|Use BETWEEN for an inclusive range.
Show names of students living in @c.|SELECT name FROM students WHERE city = '@c'|Put text inside single quotes.
Return name and score for students from @c scoring at least @s.|SELECT name, score FROM students WHERE city = '@c' AND score >= @s|AND requires both tests to pass.
List student ids with scores from @s to 92 inclusive who either live in @c or belong to department @d.|SELECT id FROM students WHERE score BETWEEN @s AND 92 AND (city = '@c' OR dept_id = @d)|Group the OR conditions so the score restriction always applies.

Sorting & LIMIT|⇅|0|SELECT name FROM students ORDER BY score DESC, id LIMIT 3|ORDER BY sorts the rows. LIMIT keeps the first few after sorting. A second key breaks ties.|Mudhal-la sort pannunga. Apram top rows edunga.|ASC is the default. Use a unique final key for stable results.
Return the first @k student names alphabetically.|SELECT name FROM students ORDER BY name LIMIT @k|Sort names ascending before limiting.|order
Return name and score for the top @k students by score, breaking ties by smaller id.|SELECT name, score FROM students ORDER BY score DESC, id LIMIT @k|Sort the score descending and id ascending.|order
Return just the score at position @k among distinct scores, highest first.|SELECT DISTINCT score FROM students ORDER BY score DESC LIMIT 1 OFFSET @o|Remove ties first. Skip one fewer row than the position.|order

Aggregates|Σ|1|SELECT COUNT(*), AVG(score) FROM students|Aggregates reduce many rows to one summary. AVG divides the sum of known values by their count.|Neraya rows-la irundhu ore summary value kidaikkum.|COUNT(*) counts rows. COUNT(column) skips NULL.
Count students scoring at least @s.|SELECT COUNT(*) FROM students WHERE score >= @s|Filter by score before counting.
Return minimum and maximum score in @c, in that order.|SELECT MIN(score), MAX(score) FROM students WHERE city = '@c'|Use two aggregates over the same filtered rows.
Return the percentage of all students scoring at least @s, rounded to two decimal places.|SELECT ROUND(100.0 * SUM(CASE WHEN score >= @s THEN 1 ELSE 0 END) / COUNT(*),2) FROM students|Count matches as ones. Multiply by 100.0 to keep decimal precision, then divide by total rows.

GROUP BY & HAVING|⊞|1|SELECT city, COUNT(*) FROM students GROUP BY city HAVING COUNT(*) > 1|GROUP BY makes a bucket for each value. HAVING tests the summary of each bucket.|WHERE rows-a filter pannum. HAVING group result-a filter pannum.|Use WHERE before grouping to reduce the input.
Show @f and student count for each @f.|SELECT @f, COUNT(*) FROM students GROUP BY @f|Group on the same field that labels the output.
Show dept_id and highest score per department, only for departments averaging at least @s.|SELECT dept_id, MAX(score) FROM students GROUP BY dept_id HAVING AVG(score) >= @s|Test AVG in HAVING even though the output uses MAX.
For scores at least @s, show city and average score rounded to one decimal for cities with at least two qualifying students.|SELECT city, ROUND(AVG(score),1) FROM students WHERE score >= @s GROUP BY city HAVING COUNT(*) >= 2|Filter scores, group by city, then discard groups smaller than two.

NULL & CASE|∅|0|SELECT name, COALESCE(mentor_id,0) FROM students|NULL means missing information. IS NULL checks for it. CASE picks the first matching branch.|NULL na value theriyala. Equal sign use pannaama IS NULL use pannunga.|COALESCE returns the first non-NULL value.
List names of students without a mentor who score at least @s.|SELECT name FROM students WHERE mentor_id IS NULL AND score >= @s|Combine IS NULL with a score test.
Return name and a label for every student. Use Pass for scores at least @s and Review otherwise.|SELECT name, CASE WHEN score >= @s THEN 'Pass' ELSE 'Review' END FROM students|Use ELSE to cover all remaining rows.
Show city and count of students who have a mentor and score at least @s. Include cities with zero matches.|SELECT city, SUM(CASE WHEN mentor_id IS NOT NULL AND score >= @s THEN 1 ELSE 0 END) FROM students GROUP BY city|Keep all rows and count qualifying ones inside SUM.

INNER JOIN|⋈|2|SELECT s.name, d.department FROM students s JOIN departments d ON s.dept_id = d.dept_id|A join pairs rows when the key condition matches. Multiple offers create multiple rows for a student.|Rendu table-um common key vechu match pannunga.|Short table aliases keep shared column names clear.
Show student name and department name for department id @d.|SELECT s.name, d.department FROM students s JOIN departments d ON s.dept_id=d.dept_id WHERE d.dept_id=@d|Match department ids before applying the filter.
Show student name and lpa for every offer from @p.|SELECT s.name, o.lpa FROM students s JOIN offers o ON s.id=o.student_id WHERE o.company='@p'|Match each offer to the student receiving it.
Show department name and number of distinct students with offers of at least @a LPA. Omit departments with no qualifying offers.|SELECT d.department, COUNT(DISTINCT s.id) FROM departments d JOIN students s ON d.dept_id=s.dept_id JOIN offers o ON o.student_id=s.id WHERE o.lpa>=@a GROUP BY d.department|Join all three tables. Count each student once even with multiple offers.

LEFT JOIN|⊣|2|SELECT s.name, o.company FROM students s LEFT JOIN offers o ON s.id=o.student_id|A left join keeps every left row. Missing right-side matches get NULL values.|Left table full-a varum. Match illana right side NULL varum.|Keep right-side conditions in ON to preserve unmatched rows.
List every student name with matching offer_id from @p. Show NULL for no match.|SELECT s.name,o.offer_id FROM students s LEFT JOIN offers o ON s.id=o.student_id AND o.company='@p'|Filter company in ON to keep everyone.
List names of students scoring at least @s who have no offers.|SELECT s.name FROM students s LEFT JOIN offers o ON s.id=o.student_id WHERE o.offer_id IS NULL AND s.score>=@s|A missing offer key identifies unmatched students.
Show each department name and count of offers worth at least @a LPA. Keep zero counts.|SELECT d.department,COUNT(o.offer_id) FROM departments d LEFT JOIN students s ON d.dept_id=s.dept_id LEFT JOIN offers o ON s.id=o.student_id AND o.lpa>=@a GROUP BY d.department|Start with departments. Keep both joins optional and count non-NULL offer keys.

Self joins|↔|2|SELECT s.name, m.name FROM students s JOIN students m ON s.mentor_id=m.id|Two aliases let one table play two roles. Each student can point to another student as mentor.|Ore table-ku rendu peru kuduthu student, mentor nu match pannunga.|Name aliases after the roles they play.
For students in @c who have mentors, show student name and mentor name.|SELECT s.name,m.name FROM students s JOIN students m ON s.mentor_id=m.id WHERE s.city='@c'|Filter the student alias by city.
Return student name and mentor name where the student scores at least @s and the mentor scores higher.|SELECT s.name,m.name FROM students s JOIN students m ON s.mentor_id=m.id WHERE s.score>=@s AND m.score>s.score|Compare the two score columns after joining.
Show pairs of student ids in the same department who both score at least @s. Smaller id first, no duplicate pairs.|SELECT a.id,b.id FROM students a JOIN students b ON a.dept_id=b.dept_id AND a.id<b.id WHERE a.score>=@s AND b.score>=@s|Using less than excludes identical and reversed pairs.

Subqueries|()|3|SELECT name FROM students WHERE score > (SELECT AVG(score) FROM students)|An inner query can provide a value or list to the outer query. A correlated query uses a value from the current outer row.|Inner query result-a outer query condition-la use pannunga.|Use EXISTS when you only need to know whether a match exists.
Show names of all students scoring above the average score of students in @c.|SELECT name FROM students WHERE score > (SELECT AVG(score) FROM students WHERE city='@c')|Filter the inner average only.
List student names with at least one offer from @p.|SELECT name FROM students WHERE id IN (SELECT student_id FROM offers WHERE company='@p')|The inner query supplies eligible ids.
Show names of students who score at least @s and above their own department average.|SELECT s.name FROM students s WHERE s.score>=@s AND s.score>(SELECT AVG(t.score) FROM students t WHERE t.dept_id=s.dept_id)|Correlate by department and keep all department members in the average.

CTEs|WITH|3|WITH top AS (SELECT * FROM students WHERE score >= 90) SELECT name FROM top|WITH names a temporary query result that the main statement can read like a table.|Oru query result-ku temporary name kuduthu adutha step-la use pannunga.|Use separate CTEs for distinct calculation stages.
Return the names of students scoring at least @s. Try using a CTE.|WITH eligible AS (SELECT * FROM students WHERE score>=@s) SELECT name FROM eligible|Name the eligible rows first.
For each student with offers, show their id and highest lpa if that maximum is at least @a.|WITH best AS (SELECT student_id, MAX(lpa) AS peak FROM offers GROUP BY student_id) SELECT student_id,peak FROM best WHERE peak>=@a|Group offers before filtering the peak.
Get the best offer per student. For best offers of at least @a LPA, show dept_id and their average best lpa rounded to two decimals. Omit empty groups.|WITH best AS (SELECT student_id,MAX(lpa) AS peak FROM offers GROUP BY student_id) SELECT s.dept_id,ROUND(AVG(b.peak),2) FROM best b JOIN students s ON s.id=b.student_id WHERE b.peak>=@a GROUP BY s.dept_id|Reduce to one offer per person before averaging by department.

Window functions|ƒ|3|SELECT name, RANK() OVER (ORDER BY score DESC) FROM students|A window calculates across related rows without collapsing them. PARTITION BY restarts the calculation for each group.|GROUP BY rows-a surukkum. Window function ovvoru row-um retain pannum.|DENSE_RANK gives tied scores the same rank without skipping numbers.
For students scoring at least @s show id and row number by score descending, smaller id first for ties.|SELECT id,ROW_NUMBER() OVER (ORDER BY score DESC,id) FROM students WHERE score>=@s|Filter before assigning unique row numbers.
Show id and dense rank by descending score within each @f group.|SELECT id,DENSE_RANK() OVER (PARTITION BY @f ORDER BY score DESC) FROM students|Start a new ranking in each partition.
Return dept_id, name and score for the top @k distinct scores per department, including ties.|WITH ranked AS (SELECT dept_id,name,score,DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY score DESC) AS r FROM students) SELECT dept_id,name,score FROM ranked WHERE r<=@k|Rank inside a CTE and filter ranks outside it.

Set operations|∪|3|SELECT id FROM students UNION SELECT student_id FROM offers|Set operations compare matching columns from two query results. UNION removes duplicates, INTERSECT keeps common rows and EXCEPT removes matches.|UNION rendu list-um serkkum. INTERSECT common values mattum tharum.|Use UNION ALL to retain duplicates.
List unique student ids who live in @c or have any offer.|SELECT id FROM students WHERE city='@c' UNION SELECT student_id FROM offers|Combine both lists and remove repeats.
List student ids scoring at least @s who also have an offer from @p.|SELECT id FROM students WHERE score>=@s INTERSECT SELECT student_id FROM offers WHERE company='@p'|Take the ids common to both queries.
List distinct department ids with students scoring at least @s but no students with offers from @p.|SELECT dept_id FROM students WHERE score>=@s EXCEPT SELECT s.dept_id FROM students s JOIN offers o ON s.id=o.student_id WHERE o.company='@p'|Subtract departments, not individual students.

Text functions|Aa|0|SELECT UPPER(name), LENGTH(name) FROM students|A scalar function transforms one value per row. SQLite counts positions from 1 in SUBSTR.|SUBSTR-la first letter position 1. LENGTH letters count pannum.|Use two vertical bars to concatenate text in SQLite.
Return uppercase names of students from @c.|SELECT UPPER(name) FROM students WHERE city='@c'|Apply UPPER to each name.
Return name and the first @k letters of the name for every student.|SELECT name,SUBSTR(name,1,@k) FROM students|Start at character one and take the requested length.
Return city and count of students whose names have at least @k letters, only where at least two qualify.|SELECT city,COUNT(*) FROM students WHERE LENGTH(name)>=@k GROUP BY city HAVING COUNT(*)>=2|Test length before grouping and count after grouping.

INSERT & UPDATE|+|4|UPDATE students SET score = score + 1 WHERE id = 2|INSERT creates rows. UPDATE changes matching rows. Every run here starts with a fresh practice database.|WHERE podala na ella rows-um change aagum. Condition-a first check pannunga.|Preview affected rows with SELECT before an update.
Insert a student with id 20, name Arun, city @c, score @s, dept_id @d and no mentor.|INSERT INTO students(id,name,city,score,dept_id,mentor_id) VALUES(20,'Arun','@c',@s,@d,NULL)|Align the values with the listed columns.|write
Increase scores by @k for students in @c only.|UPDATE students SET score=score+@k WHERE city='@c'|Use the old score on the right side.|write
Award @k bonus marks to students with no offers, capping scores at 100.|UPDATE students SET score=MIN(100,score+@k) WHERE NOT EXISTS (SELECT 1 FROM offers WHERE student_id=students.id)|Exclude anyone with a matching offer. SQLite MIN with two arguments caps each score.|write

DELETE|−|4|DELETE FROM offers WHERE offer_id = 5|DELETE removes each row that satisfies the condition. The practice database resets after every run.|Condition match aagura rows mattum delete aagum. Inga ovvoru run-um fresh copy.|Test the same WHERE clause with SELECT first.
Delete all offers from @p.|DELETE FROM offers WHERE company='@p'|Match the company name exactly.|write
Delete offers below @a LPA for students from @c only.|DELETE FROM offers WHERE lpa<@a AND student_id IN (SELECT id FROM students WHERE city='@c')|Restrict both salary and student membership.|write
Delete offers worth at most @a LPA only when the same student has a strictly better offer.|DELETE FROM offers AS o WHERE lpa<=@a AND EXISTS (SELECT 1 FROM offers b WHERE b.student_id=o.student_id AND b.lpa>o.lpa)|Compare each offer with other offers of the same person.|write`.split('\n\n').map(block=>{
let [head,...tasks]=block.split('\n'),[name,icon,group,example,why,ta,tip]=head.split('|')
return {name,icon,group,example,why,ta,tip,tasks}})
function task({id,l,n}){
let [s,c,d,k,a,f,p]=variants[n],o=k-1
if(id===11&&l===1&&n===2)f='mentor_id'
let [prompt,sql,hint,type]=bank[id].tasks[l].replace(/@([scdkafpo])/g,(_,x)=>({s,c,d,k,a,f,p,o})[x]).split('|')
return {prompt,sql,hint,type}}
