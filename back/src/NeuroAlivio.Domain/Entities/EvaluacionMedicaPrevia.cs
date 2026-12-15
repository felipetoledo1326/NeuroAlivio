using NeuroAlivio.Domain.Common;

namespace NeuroAlivio.Domain.Entities;

public class EvaluacionMedicaPrevia : EntidadClinica
{
    public Guid PacienteId { get; set; }
    public Paciente? Paciente { get; set; }
    public DateOnly Fecha { get; set; }
    public bool DolorToracico { get; set; }
    public bool Sincope { get; set; }
    public bool PerdidaPesoMayor10Porciento { get; set; }
    public bool EnfermedadOsteoarticular { get; set; }
    public bool HtaNoControlada { get; set; }
    public bool FracturaReciente { get; set; }
    public string? Observaciones { get; set; }

    public bool TieneContraindicaciones =>
        DolorToracico || Sincope || PerdidaPesoMayor10Porciento
        || EnfermedadOsteoarticular || HtaNoControlada || FracturaReciente;
}
