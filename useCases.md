```plantuml

package Quiz {

:Employee: --> (Answer Quiz)
(Answer Quiz) --> :Quiz system:
:Quiz system: --> (Process Quiz Answers)

:Company Admin: --> (View Quiz Data)
:Company Admin: --> (Edit Quiz)

}

```